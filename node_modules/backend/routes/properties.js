const express = require('express');
const router = express.Router();

const {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
  deletePropertyImage
} = require('../controllers/propertyController');

const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { uploadPropertyImages, handleUploadError } = require('../middleware/upload');
const {
  validateProperty,
  validateObjectId,
  validateSearch
} = require('../middleware/validation');

// Routes publiques
router.get('/', optionalAuth, validateSearch, getProperties);
router.get('/:id', optionalAuth, validateObjectId, getProperty);

// Routes protégées
router.use(authenticate); // Toutes les routes suivantes nécessitent une authentification

// Routes pour les propriétaires et admins
router.post('/', 
  authorize('proprietaire', 'admin'), 
  uploadPropertyImages, 
  handleUploadError, 
  validateProperty, 
  createProperty
);

router.put('/:id', 
  authorize('proprietaire', 'admin'), 
  validateObjectId, 
  uploadPropertyImages, 
  handleUploadError, 
  validateProperty, 
  updateProperty
);

router.delete('/:id', 
  authorize('proprietaire', 'admin'), 
  validateObjectId, 
  deleteProperty
);

// Routes pour gérer ses propres propriétés
router.get('/my/properties', 
  authorize('proprietaire', 'admin'), 
  getMyProperties
);

// Route pour supprimer une image spécifique
router.delete('/:id/images/:imageId', 
  authorize('proprietaire', 'admin'), 
  validateObjectId, 
  deletePropertyImage
);

module.exports = router;
