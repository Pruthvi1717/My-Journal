/**
 * routes/images.js
 * Image upload endpoints using multer (memory storage) + Cloudinary.
 */

const router     = require('express').Router();
const multer     = require('multer');
const Entry      = require('../models/Entry');
const { uploadImage, deleteImage, getThumbnailUrl } = require('../services/cloudinaryService');

// Multer — store in memory (we stream straight to Cloudinary)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ─── POST /api/images/upload ──────────────────────────────────────────────────
// Upload 1-5 images (not yet attached to an entry)
// Returns array of { url, publicId, width, height }
router.post('/upload', upload.array('images', 5), asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No images uploaded' });
  }

  const uploaded = await Promise.all(
    req.files.map(file => uploadImage(file.buffer, 'journal-entries'))
  );

  res.status(201).json({ images: uploaded });
}));

// ─── POST /api/images/entry/:entryId ─────────────────────────────────────────
// Upload images and attach directly to an existing entry
router.post('/entry/:entryId', upload.array('images', 5), asyncHandler(async (req, res) => {
  const entry = await Entry.findById(req.params.entryId);
  if (!entry) return res.status(404).json({ error: 'Entry not found' });

  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No images uploaded' });
  }

  const uploaded = await Promise.all(
    req.files.map(file => uploadImage(file.buffer, 'journal-entries'))
  );

  // Attach to entry
  entry.images.push(...uploaded.map(img => ({
    url:      img.url,
    publicId: img.publicId,
    width:    img.width,
    height:   img.height,
    caption:  ''
  })));

  await entry.save();
  res.json({ images: entry.images });
}));

// ─── PATCH /api/images/entry/:entryId/:imageId/caption ───────────────────────
// Update caption of a specific image in an entry
router.patch('/entry/:entryId/:imageId/caption', asyncHandler(async (req, res) => {
  const { caption } = req.body;
  const entry = await Entry.findById(req.params.entryId);
  if (!entry) return res.status(404).json({ error: 'Entry not found' });

  const img = entry.images.id(req.params.imageId);
  if (!img) return res.status(404).json({ error: 'Image not found' });

  img.caption = caption || '';
  await entry.save();
  res.json({ image: img });
}));

// ─── DELETE /api/images/entry/:entryId/:imageId ───────────────────────────────
// Remove an image from an entry and delete from Cloudinary
router.delete('/entry/:entryId/:imageId', asyncHandler(async (req, res) => {
  const entry = await Entry.findById(req.params.entryId);
  if (!entry) return res.status(404).json({ error: 'Entry not found' });

  const img = entry.images.id(req.params.imageId);
  if (!img) return res.status(404).json({ error: 'Image not found' });

  // Delete from Cloudinary
  await deleteImage(img.publicId);

  // Remove from entry
  entry.images.pull(req.params.imageId);
  await entry.save();

  res.json({ message: 'Image deleted' });
}));

// ─── Error handler for multer ─────────────────────────────────────────────────
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  next(err);
});

module.exports = router;
