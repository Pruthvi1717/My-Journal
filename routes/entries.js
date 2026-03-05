const router = require('express').Router();
const Entry  = require('../models/Entry');

// ─── Helper ───────────────────────────────────────────────────────────────────
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ─── GET /api/entries ─────────────────────────────────────────────────────────
// Query params: ?mood=Happy&tag=personal&search=text&page=1&limit=20&sort=newest
router.get('/', asyncHandler(async (req, res) => {
  const { mood, tag, search, page = 1, limit = 20, sort = 'newest', favorite } = req.query;

  const filter = {};
  if (mood)     filter.mood = mood;
  if (tag)      filter.tag  = tag;
  if (favorite === 'true') filter.isFavorite = true;

  // Full-text search
  if (search) {
    filter.$text = { $search: search };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt:  1 },
    longest: { words: -1 }
  };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [entries, total] = await Promise.all([
    Entry.find(filter)
         .sort(sortMap[sort] || sortMap.newest)
         .skip(skip)
         .limit(parseInt(limit))
         .lean(),
    Entry.countDocuments(filter)
  ]);

  res.json({
    entries,
    pagination: {
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      limit: parseInt(limit)
    }
  });
}));

// ─── GET /api/entries/:id ─────────────────────────────────────────────────────
router.get('/:id', asyncHandler(async (req, res) => {
  const entry = await Entry.findById(req.params.id).lean();
  if (!entry) return res.status(404).json({ error: 'Entry not found' });
  res.json(entry);
}));

// ─── POST /api/entries ────────────────────────────────────────────────────────
router.post('/', asyncHandler(async (req, res) => {
  const { title, body, mood, moodEmoji, tag, isFavorite } = req.body;

  const entry = await Entry.create({
    title: title || 'Untitled Entry',
    body,
    mood:      mood      || 'Neutral',
    moodEmoji: moodEmoji || '📝',
    tag:       tag       || 'personal',
    isFavorite: isFavorite || false
  });

  res.status(201).json(entry);
}));

// ─── PUT /api/entries/:id ─────────────────────────────────────────────────────
router.put('/:id', asyncHandler(async (req, res) => {
  const { title, body, mood, moodEmoji, tag, isFavorite } = req.body;

  const entry = await Entry.findByIdAndUpdate(
    req.params.id,
    { title, body, mood, moodEmoji, tag, isFavorite },
    { new: true, runValidators: true }
  );

  if (!entry) return res.status(404).json({ error: 'Entry not found' });
  res.json(entry);
}));

// ─── PATCH /api/entries/:id/favorite ─────────────────────────────────────────
router.patch('/:id/favorite', asyncHandler(async (req, res) => {
  const entry = await Entry.findById(req.params.id);
  if (!entry) return res.status(404).json({ error: 'Entry not found' });
  entry.isFavorite = !entry.isFavorite;
  await entry.save();
  res.json({ isFavorite: entry.isFavorite });
}));

// ─── DELETE /api/entries/:id ──────────────────────────────────────────────────
router.delete('/:id', asyncHandler(async (req, res) => {
  const entry = await Entry.findByIdAndDelete(req.params.id);
  if (!entry) return res.status(404).json({ error: 'Entry not found' });
  res.json({ message: 'Entry deleted', id: req.params.id });
}));

// ─── GET /api/entries/export/all ─────────────────────────────────────────────
router.get('/export/all', asyncHandler(async (req, res) => {
  const entries = await Entry.find().sort({ createdAt: -1 }).lean();

  // Build plain-text export
  let txt = '═══════════════════════════════\n';
  txt += '         MY LIFE JOURNAL\n';
  txt += '═══════════════════════════════\n\n';
  txt += `Total Entries: ${entries.length}\n`;
  txt += `Exported: ${new Date().toLocaleDateString()}\n\n`;

  entries.forEach(e => {
    txt += `─────────────────────────────\n`;
    txt += `${e.title}\n`;
    txt += `${new Date(e.createdAt).toDateString()}\n`;
    txt += `Mood: ${e.moodEmoji} ${e.mood}  |  Tag: #${e.tag}\n\n`;
    txt += e.body + '\n\n';
  });

  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Content-Disposition', `attachment; filename="my-journal-${Date.now()}.txt"`);
  res.send(txt);
}));

module.exports = router;
