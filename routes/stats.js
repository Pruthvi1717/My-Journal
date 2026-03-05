const router = require('express').Router();
const Entry  = require('../models/Entry');

const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// GET /api/stats — full dashboard stats
router.get('/', asyncHandler(async (req, res) => {
  const [
    totalEntries,
    moodAgg,
    tagAgg,
    wordAgg,
    recentAgg,
    calendarAgg
  ] = await Promise.all([

    // Total count
    Entry.countDocuments(),

    // Mood breakdown
    Entry.aggregate([
      { $group: { _id: '$mood', count: { $sum: 1 }, emoji: { $first: '$moodEmoji' } } },
      { $sort: { count: -1 } }
    ]),

    // Top tags
    Entry.aggregate([
      { $group: { _id: '$tag', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]),

    // Word stats
    Entry.aggregate([
      {
        $group: {
          _id: null,
          totalWords: { $sum: '$words' },
          avgWords:   { $avg: '$words' },
          maxWords:   { $max: '$words' },
          minWords:   { $min: '$words' }
        }
      }
    ]),

    // Last 30 days entry counts (for chart)
    Entry.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
          }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          words: { $sum: '$words' }
        }
      },
      { $sort: { _id: 1 } }
    ]),

    // All entry dates for streak/calendar
    Entry.find({}, { createdAt: 1 }).lean()
  ]);

  // ── Calculate writing streak ──────────────────────────────────────────────
  const entryDates = new Set(
    calendarAgg.map(e => new Date(e.createdAt).toDateString())
  );

  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (entryDates.has(d.toDateString())) streak++;
    else break;
  }

  const ws = wordAgg[0] || { totalWords: 0, avgWords: 0, maxWords: 0 };

  res.json({
    totalEntries,
    streak,
    totalWords:  Math.round(ws.totalWords || 0),
    avgWords:    Math.round(ws.avgWords   || 0),
    maxWords:    Math.round(ws.maxWords   || 0),
    moodBreakdown: moodAgg,
    topTags:       tagAgg,
    last30Days:    recentAgg,
    entryDates:    [...entryDates]
  });
}));

module.exports = router;
