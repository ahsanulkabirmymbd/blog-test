const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs/promises');
const db = require('../../models/database');
const { authenticateApi } = require('../../models/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads'));
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter to allow only images and common media types
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
    'video/mp4', 'video/avi', 'video/quicktime',
    'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain', 'text/csv', 'application/json'
  ];

  const allowedExtensions = ['.jpeg', '.jpg', '.png', '.gif', '.webp', '.mp4', '.avi', '.mov', '.pdf', '.doc', '.docx', '.txt', '.csv', '.json'];

  const fileExt = path.extname(file.originalname).toLowerCase();
  const isValidMime = allowedMimes.includes(file.mimetype);
  const isValidExt = allowedExtensions.includes(fileExt);

  if (isValidMime && isValidExt) {
    return cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Only images, videos, and documents are allowed. Received: ${file.mimetype}, ${fileExt}`));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// POST /api/media-upload - Upload media file
router.post('/', authenticateApi, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded',
        message: 'Please select a file to upload'
      });
    }

    // Get uploader info from session or API headers
    let uploadedBy = 'API User';
    if (req.session && req.session.username) {
      uploadedBy = req.session.username;
    }

    // Save file info to database
    const [result] = await db.pool.execute(
      'INSERT INTO media (filename, original_name, mimetype, size, path, uploaded_by) VALUES (?, ?, ?, ?, ?, ?)',
      [
        req.file.filename,
        req.file.originalname,
        req.file.mimetype,
        req.file.size,
        req.file.path,
        uploadedBy
      ]
    );

    // Return success response
    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        id: result.insertId,
        filename: req.file.filename,
        original_name: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`,
        uploaded_by: uploadedBy,
        uploaded_at: new Date()
      }
    });

  } catch (error) {
    console.error('Media upload error:', error);

    // Remove uploaded file if database insert failed
    if (req.file && req.file.path) {
      const fs = require('fs');
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error removing failed upload:', err);
      });
    }

    res.status(500).json({
      success: false,
      error: 'Upload failed',
      message: error.message || 'An error occurred while uploading the file'
    });
  }
});

// GET /api/media-upload - List uploaded media
router.get('/', authenticateApi, async (req, res) => {
  try {
    const [rows] = await db.pool.execute(
      'SELECT id, filename, original_name, mimetype, size, uploaded_by, uploaded_at FROM media ORDER BY uploaded_at DESC'
    );

    // Add URL to each media item
    const mediaWithUrls = rows.map(media => ({
      ...media,
      url: `/uploads/${media.filename}`
    }));

    res.json({
      success: true,
      data: mediaWithUrls
    });

  } catch (error) {
    console.error('Media list error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve media',
      message: error.message
    });
  }
});

// DELETE /api/media-upload/:id - Delete media file
router.delete('/:id', authenticateApi, async (req, res) => {
  try {
    const mediaId = parseInt(req.params.id, 10);

    if (Number.isNaN(mediaId) || mediaId < 1) {
      return res.status(400).json({
        success: false,
        error: 'Invalid media ID',
        message: 'id must be a positive integer'
      });
    }

    // Get media info from database
    const [rows] = await db.pool.execute(
      'SELECT filename, path FROM media WHERE id = ?',
      [mediaId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Media not found',
        message: 'The requested media file does not exist'
      });
    }

    const media = rows[0];

    const filePath = path.join(__dirname, '../../public/uploads', media.filename);

    try {
      await fs.unlink(filePath);
    } catch (fileError) {
      if (fileError.code !== 'ENOENT') {
        console.error('Error deleting file:', fileError);
        return res.status(500).json({
          success: false,
          error: 'File deletion failed',
          message: 'Could not delete the file from storage'
        });
      }
    }

    await db.pool.execute('DELETE FROM media WHERE id = ?', [mediaId]);

    res.json({
      success: true,
      message: 'Media file deleted successfully'
    });

  } catch (error) {
    console.error('Media delete error:', error);
    res.status(500).json({
      success: false,
      error: 'Delete failed',
      message: error.message
    });
  }
});

module.exports = router;
