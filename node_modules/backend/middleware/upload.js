const multer = require('multer');
const path = require('path');

// Configuration de stockage en mémoire pour Cloudinary
const storage = multer.memoryStorage();

// Filtre pour les types de fichiers
const fileFilter = (req, file, cb) => {
  // Types d'images autorisés
  const allowedImageTypes = /jpeg|jpg|png|gif|webp/;
  // Types de documents autorisés
  const allowedDocTypes = /pdf|doc|docx|txt/;
  
  const extname = allowedImageTypes.test(path.extname(file.originalname).toLowerCase()) ||
                  allowedDocTypes.test(path.extname(file.originalname).toLowerCase());
  
  const mimetype = allowedImageTypes.test(file.mimetype) ||
                   allowedDocTypes.test(file.mimetype) ||
                   file.mimetype.startsWith('application/');

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Type de fichier non autorisé. Seuls les images (JPEG, JPG, PNG, GIF, WebP) et documents (PDF, DOC, DOCX, TXT) sont acceptés.'));
  }
};

// Configuration Multer
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
    files: 10 // Maximum 10 fichiers
  },
  fileFilter: fileFilter
});

// Middleware pour upload d'images de propriétés (multiple)
const uploadPropertyImages = upload.array('images', 10);

// Middleware pour upload d'avatar utilisateur (single)
const uploadAvatar = upload.single('avatar');

// Middleware pour upload de fichiers de messages (multiple)
const uploadMessageFiles = upload.array('files', 5);

// Middleware pour upload de documents (single)
const uploadDocument = upload.single('document');

// Middleware de gestion d'erreurs pour Multer
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'Fichier trop volumineux. Taille maximum: 10MB'
      });
    }
    
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Trop de fichiers. Maximum autorisé: 10 fichiers'
      });
    }
    
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Champ de fichier inattendu'
      });
    }
  }
  
  if (error.message.includes('Type de fichier non autorisé')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  next(error);
};

// Middleware pour valider la présence de fichiers
const requireFiles = (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Au moins un fichier est requis'
    });
  }
  next();
};

// Middleware pour valider la présence d'un fichier
const requireFile = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Un fichier est requis'
    });
  }
  next();
};

module.exports = {
  upload,
  uploadPropertyImages,
  uploadAvatar,
  uploadMessageFiles,
  uploadDocument,
  handleUploadError,
  requireFiles,
  requireFile
};
