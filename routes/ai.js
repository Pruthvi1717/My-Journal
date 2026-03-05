/**
 * routes/ai.js
 * All AI-powered endpoints for the journal app.
 */

const router  = require('express').Router();
const Entry   = require('../models/Entry');
const ai      = require('../services/aiService');

const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ─── POST /api/ai/analyze/:entryId ───────────────────────────────────────────
// Analyze a single journal entry and save results to DB
router.post('/analyze/:entryId', asyncHandler(async (req, res) => {
  const entry = await Entry.findById(req.params.entryId);
  if (!entry) return res.status(404).json({ error: 'Entry not found' });

  const analysis = await ai.analyzeEntry(entry);

  // Save analysis back to the entry
  entry.aiAnalysis = { ...analysis, analyzedAt: new Date() };
  await entry.save();

  res.json({ analysis: entry.aiAnalysis });
}));

// ─── GET /api/ai/weekly-summary ──────────────────────────────────────────────
// Generate a weekly narrative summary from the last 7 days of entries
router.get('/weekly-summary', asyncHandler(async (req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 7);

  const entries = await Entry.find({ createdAt: { $gte: since } })
    .sort({ createdAt: 1 })
    .lean();

  if (!entries.length) {
    return res.json({ summary: "You haven't written any entries this week yet. Start today — even a few sentences make a difference! ✦" });
  }

  const summary = await ai.generateWeeklySummary(entries);
  res.json({ summary, entryCount: entries.length });
}));

// ─── GET /api/ai/prompts ─────────────────────────────────────────────────────
// Get 3 personalized writing prompts based on recent journal history
router.get('/prompts', asyncHandler(async (req, res) => {
  const recent = await Entry.find()
    .sort({ createdAt: -1 })
    .limit(10)
    .select('mood tag')
    .lean();

  const recentMoods = [...new Set(recent.map(e => e.mood))];
  const recentTags  = [...new Set(recent.map(e => e.tag).filter(Boolean))];

  const prompts = await ai.generateWritingPrompt(
    recentMoods.length ? recentMoods : ['Neutral'],
    recentTags.length  ? recentTags  : ['personal']
  );

  res.json({ prompts });
}));

// ─── POST /api/ai/follow-up ──────────────────────────────────────────────────
// Generate a follow-up question while the user is writing
router.post('/follow-up', asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text || text.trim().length < 20) {
    return res.json({ question: 'What made today different from yesterday?' });
  }

  const question = await ai.generateFollowUpQuestion(text);
  res.json({ question });
}));

// ─── GET /api/ai/mood-insight ─────────────────────────────────────────────────
// Generate a pattern insight from the last 30 days of mood data
router.get('/mood-insight', asyncHandler(async (req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const moodData = await Entry.aggregate([
    { $match: { createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        mood: { $last: '$mood' },
        sentimentScore: { $avg: '$aiAnalysis.sentimentScore' }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  if (!moodData.length) {
    return res.json({ insight: 'Start writing to unlock your mood pattern insights!' });
  }

  const insight = await ai.generateMoodInsight(moodData);
  res.json({ insight });
}));

// ─── POST /api/ai/image-caption ───────────────────────────────────────────────
// Generate a caption for an uploaded image
router.post('/image-caption', asyncHandler(async (req, res) => {
  const { imageUrl } = req.body;
  if (!imageUrl) return res.status(400).json({ error: 'imageUrl is required' });

  const caption = await ai.generateImageCaption(imageUrl);
  res.json({ caption });
}));

// ─── GET /api/ai/all-analyses ─────────────────────────────────────────────────
// Return sentiment timeline for chart
router.get('/all-analyses', asyncHandler(async (req, res) => {
  const entries = await Entry.find({ 'aiAnalysis.analyzedAt': { $exists: true } })
    .sort({ createdAt: -1 })
    .limit(30)
    .select('title mood aiAnalysis createdAt')
    .lean();

  res.json({ entries });
}));

module.exports = router;
