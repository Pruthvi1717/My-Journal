// routes/memories.js
const router       = require('express').Router();
const multer       = require('multer');
const Memory       = require('../models/Memory');
const { uploadImage, deleteImage } = require('../services/cloudinaryService');

const upload       = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });
const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ─── GET all memories ───────────────────────────────────────────────────────
router.get('/', asyncHandler(async (req, res) => {
  res.json(await Memory.find().sort({ createdAt: -1 }));
}));

// ─── POST create memory WITHOUT image (JSON) ────────────────────────────────
router.post('/', asyncHandler(async (req, res) => {
  res.status(201).json(await Memory.create(req.body));
}));

// ─── POST create memory WITH image (multipart/form-data) ────────────────────
router.post('/upload', upload.single('image'), asyncHandler(async (req, res) => {
  let imageData = null;

  if (req.file) {
    const uploaded = await uploadImage(req.file.buffer, 'journal-memories');
    imageData = {
      url:      uploaded.url,
      publicId: uploaded.publicId,
      caption:  (req.body.caption || '').trim(),
      width:    uploaded.width,
      height:   uploaded.height
    };
  }

  const tags = req.body.tags
    ? req.body.tags.split(',').map(t => t.trim()).filter(Boolean)
    : [];

  const memData = {
    emoji: req.body.emoji  || '📸',
    label: req.body.label  || 'Memory',
    note:  req.body.note   || '',
    color: req.body.color  || '#e8dcc8',
    image: imageData,
    tags
  };

  res.status(201).json(await Memory.create(memData));
}));

// ─── PUT update memory ──────────────────────────────────────────────────────
router.put('/:id', asyncHandler(async (req, res) => {
  const m = await Memory.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!m) return res.status(404).json({ error: 'Memory not found' });
  res.json(m);
}));

// ─── DELETE memory + Cloudinary cleanup ────────────────────────────────────
router.delete('/:id', asyncHandler(async (req, res) => {
  const m = await Memory.findByIdAndDelete(req.params.id);
  if (m?.image?.publicId) {
    await deleteImage(m.image.publicId).catch(err =>
      console.warn('Cloudinary delete warning:', err.message)
    );
  }
  res.json({ message: 'Memory deleted' });
}));

module.exports = router;