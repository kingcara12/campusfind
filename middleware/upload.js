const multer = require('multer');
const path = require('path');

/**
 * Multer configuration for image uploads
 * Saves to public/uploads, accepts only jpg, png, webp, max 10MB
 * Renames files to timestamp + random number + extension
 */

// Allowed MIME types and their extensions
const ALLOWED_MIME_TYPES = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

// File filter to validate file type
const fileFilter = (req, file, cb) => {
    const allowedExtensions = Object.values(ALLOWED_MIME_TYPES);
    const fileExtension = path.extname(file.originalname).toLowerCase();

    // Check both MIME type and extension
    const isMimeAllowed = ALLOWED_MIME_TYPES.hasOwnProperty(file.mimetype);
    const isExtAllowed = allowedExtensions.includes(fileExtension);

    if (isMimeAllowed && isExtAllowed) {
        cb(null, true);
    } else {
        cb(new Error('INVALID_FILE_TYPE'), false);
    }
};

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', 'public', 'uploads'));
    },
    filename: (req, file, cb) => {
        // Get the correct extension from MIME type (more reliable than original name)
        const extension = ALLOWED_MIME_TYPES[file.mimetype] || path.extname(file.originalname).toLowerCase();
        // Generate unique filename: timestamp-randomnumber.extension
        const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${extension}`;
        cb(null, uniqueName);
    }
});

// Multer instance with configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    }
});

/**
 * Wrapper middleware to catch multer errors and return JSON responses
 * instead of crashing the server
 * @param {string} fieldName - The name of the form field (e.g., 'photo')
 * @returns {Function} Express middleware
 */
function handleUpload(fieldName) {
    return (req, res, next) => {
        const singleUpload = upload.single(fieldName);

        singleUpload(req, res, (err) => {
            if (err) {
                // Multer error (file size, unexpected field, etc.)
                if (err instanceof multer.MulterError) {
                    if (err.code === 'LIMIT_FILE_SIZE') {
                        return res.status(400).json({
                            error: true,
                            msg: 'File too large. Maximum size is 10 MB.',
                            errors: ['FILE_TOO_LARGE']
                        });
                    }
                    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
                        return res.status(400).json({
                            error: true,
                            msg: 'Unexpected file field. Use field name: ' + fieldName,
                            errors: ['UNEXPECTED_FIELD']
                        });
                    }
                    // Other multer errors
                    console.error('Multer error:', err);
                    return res.status(500).json({
                        error: true,
                        msg: 'File upload failed.',
                        errors: ['UPLOAD_ERROR']
                    });
                }

                // Custom file filter error
                if (err.message === 'INVALID_FILE_TYPE') {
                    return res.status(400).json({
                        error: true,
                        msg: 'Invalid file type. Only JPG, PNG, and WebP images are allowed.',
                        errors: ['INVALID_FILE_TYPE']
                    });
                }

                // Unknown error
                console.error('Upload error:', err);
                return res.status(500).json({
                    error: true,
                    msg: 'Internal server error during file upload.',
                    errors: ['SERVER_ERROR']
                });
            }

            // No error, proceed
            next();
        });
    };
}

module.exports = {
    upload,
    handleUpload,
    ALLOWED_MIME_TYPES
};
