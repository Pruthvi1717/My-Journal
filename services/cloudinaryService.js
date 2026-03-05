/**
 * services/cloudinaryService.js
 * Handles all Cloudinary image operations.
 */

const cloudinary = require('cloudinary').v2;

// Configure once (reads from .env automatically)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

/**
 * Upload a buffer or base64 string to Cloudinary
 * @param {Buffer|string} fileData - file buffer or base64 string
 * @param {string} folder - Cloudinary folder name
 * @returns {object} { url, publicId, width, height }
 */
async function uploadImage(fileData, folder = 'journal-entries') {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder,
      resource_type: 'image',
      transformation: [
        { quality: 'auto:good' },
        { fetch_format: 'auto' },
        { width: 1200, crop: 'limit' }  // max 1200px wide
      ]
    };

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url:      result.secure_url,
          publicId: result.public_id,
          width:    result.width,
          height:   result.height
        });
      }
    );

    if (Buffer.isBuffer(fileData)) {
      uploadStream.end(fileData);
    } else {
      // base64 string
      cloudinary.uploader.upload(fileData, uploadOptions)
        .then(result => resolve({
          url:      result.secure_url,
          publicId: result.public_id,
          width:    result.width,
          height:   result.height
        }))
        .catch(reject);
    }
  });
}

/**
 * Delete an image from Cloudinary by public_id
 */
async function deleteImage(publicId) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn('Cloudinary delete warning:', err.message);
  }
}

/**
 * Get a transformation URL (resize on-the-fly)
 */
function getThumbnailUrl(publicId, width = 400, height = 300) {
  return cloudinary.url(publicId, {
    width, height,
    crop: 'fill',
    quality: 'auto',
    fetch_format: 'auto'
  });
}

module.exports = { uploadImage, deleteImage, getThumbnailUrl };
