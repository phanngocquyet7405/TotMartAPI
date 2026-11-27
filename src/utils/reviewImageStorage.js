const cloudinary = require('cloudinary').v2;
const config = require('../config/environment');
const logger = require('./logger');

cloudinary.config({
  cloud_name: config.cloudinary.cloud_name,
  api_key: config.cloudinary.api_key,
  api_secret: config.cloudinary.api_secret,
  secure: true,
});

async function cleanupReviewImages(images = []) {
  for (const image of images) {
    if (!image?.public_id) continue;
    try {
      await cloudinary.uploader.destroy(image.public_id, {
        resource_type: 'image',
        invalidate: true,
      });
    } catch (error) {
      // Cleanup must not mask a committed database write or original upload error.
      logger.warn({ err: error, publicId: image.public_id }, 'Review image cleanup requires retry');
    }
  }
}

async function uploadReviewImages(files = []) {
  const uploaded = [];
  try {
    for (const file of files || []) {
      const image = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'reviews',
            resource_type: 'image',
            format: 'webp',
            transformation: [{ width: 1200, crop: 'limit' }, { quality: 'auto' }],
            timeout: 60000,
          },
          (error, result) =>
            error
              ? reject(error)
              : resolve({ url: result.secure_url, public_id: result.public_id }),
        );
        stream.once('error', reject);
        stream.end(file.buffer);
      });
      uploaded.push(image);
    }
    return uploaded;
  } catch (error) {
    await cleanupReviewImages(uploaded);
    throw error;
  }
}

module.exports = { uploadReviewImages, cleanupReviewImages };
