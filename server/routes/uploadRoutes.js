const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');

const hasCloudinary = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

const uploadToCloudinary = async (file) => {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'pg-tiffin-finder';
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
  const signature = crypto
    .createHash('sha1')
    .update(signaturePayload)
    .digest('hex');

  const fileBuffer = fs.readFileSync(file.path);
  const formData = new FormData();
  formData.append(
    'file',
    new Blob([fileBuffer], { type: file.mimetype }),
    file.originalname
  );
  formData.append('api_key', process.env.CLOUDINARY_API_KEY);
  formData.append('timestamp', String(timestamp));
  formData.append('folder', folder);
  formData.append('signature', signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/auto/upload`,
    { method: 'POST', body: formData }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || 'Cloudinary upload failed');
  }
  fs.unlink(file.path, () => {});
  return data.secure_url;
};

router.post('/', protect, (req, res, next) => {
  upload.array('files', 5)(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'File upload error' });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'No files uploaded' });
    }

    try {
      if (hasCloudinary()) {
        const urls = await Promise.all(req.files.map(uploadToCloudinary));
        return res.status(201).json({ urls, storage: 'cloudinary' });
      }
      const urls = req.files.map((file) => `/uploads/${file.filename}`);
      return res.status(201).json({ urls, storage: 'local' });
    } catch (uploadErr) {
      return next(uploadErr);
    }
  });
});

module.exports = router;
