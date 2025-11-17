const { body, param, query, validationResult } = require('express-validator');

// Middleware pour gérer les erreurs de validation
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(error => ({
      field: error.path,
      message: error.msg,
      value: error.value
    }));

    return res.status(400).json({
      success: false,
      message: 'Erreurs de validation',
      errors: formattedErrors
    });
  }
  
  next();
};

// Validations pour l'authentification
const validateRegister = [
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Le prénom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
    .withMessage('Le prénom ne peut contenir que des lettres'),
  
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Le nom doit contenir entre 2 et 50 caractères')
    .matches(/^[a-zA-ZÀ-ÿ\s]+$/)
    .withMessage('Le nom ne peut contenir que des lettres'),
  
  body('email')
    .isEmail()
    .withMessage('Email invalide')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Le mot de passe doit contenir au moins 6 caractères')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Le mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre'),
  
  body('phone')
    .matches(/^[0-9+\-\s()]+$/)
    .withMessage('Numéro de téléphone invalide'),
  
  body('role')
    .optional()
    .isIn(['client', 'proprietaire'])
    .withMessage('Rôle invalide'),
  
  handleValidationErrors
];

const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Email invalide')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Le mot de passe est requis'),
  
  handleValidationErrors
];

// Validations pour les propriétés
const validateProperty = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Le titre doit contenir entre 5 et 100 caractères'),
  
  body('description')
    .trim()
    .isLength({ min: 20, max: 2000 })
    .withMessage('La description doit contenir entre 20 et 2000 caractères'),
  
  body('type')
    .isIn(['maison', 'appartement', 'villa', 'studio', 'duplex', 'penthouse', 'terrain'])
    .withMessage('Type de propriété invalide'),
  
  body('category')
    .isIn(['vente', 'location', 'location_courte'])
    .withMessage('Catégorie invalide'),
  
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Le prix doit être un nombre positif'),
  
  body('location.address')
    .trim()
    .notEmpty()
    .withMessage('L\'adresse est requise'),
  
  body('location.city')
    .trim()
    .notEmpty()
    .withMessage('La ville est requise'),
  
  body('location.region')
    .trim()
    .notEmpty()
    .withMessage('La région est requise'),
  
  body('features.area')
    .isFloat({ min: 1 })
    .withMessage('La superficie doit être positive'),
  
  body('features.bedrooms')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Le nombre de chambres doit être un entier positif'),
  
  body('features.bathrooms')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Le nombre de salles de bain doit être un entier positif'),
  
  handleValidationErrors
];

// Validations pour les réservations
const validateReservation = [
  body('property')
    .isMongoId()
    .withMessage('ID de propriété invalide'),
  
  body('type')
    .isIn(['visite', 'reservation', 'achat'])
    .withMessage('Type de réservation invalide'),
  
  body('dates.checkIn')
    .optional()
    .isISO8601()
    .withMessage('Date d\'arrivée invalide')
    .custom((value, { req }) => {
      if (req.body.type === 'reservation' && !value) {
        throw new Error('Date d\'arrivée requise pour les réservations');
      }
      if (value && new Date(value) < new Date()) {
        throw new Error('La date d\'arrivée ne peut pas être dans le passé');
      }
      return true;
    }),
  
  body('dates.checkOut')
    .optional()
    .isISO8601()
    .withMessage('Date de départ invalide')
    .custom((value, { req }) => {
      if (req.body.type === 'reservation' && !value) {
        throw new Error('Date de départ requise pour les réservations');
      }
      if (value && req.body.dates && req.body.dates.checkIn && new Date(value) <= new Date(req.body.dates.checkIn)) {
        throw new Error('La date de départ doit être après la date d\'arrivée');
      }
      return true;
    }),
  
  body('dates.visitDate')
    .optional()
    .isISO8601()
    .withMessage('Date de visite invalide')
    .custom((value, { req }) => {
      if (req.body.type === 'visite' && !value) {
        throw new Error('Date de visite requise pour les visites');
      }
      if (value && new Date(value) < new Date()) {
        throw new Error('La date de visite ne peut pas être dans le passé');
      }
      return true;
    }),
  
  body('guests.adults')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Au moins un adulte est requis'),
  
  body('guests.children')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Le nombre d\'enfants ne peut pas être négatif'),
  
  handleValidationErrors
];

// Validations pour les messages
const validateMessage = [
  body('receiver')
    .isMongoId()
    .withMessage('ID de destinataire invalide'),
  
  body('content.text')
    .optional()
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Le message doit contenir entre 1 et 1000 caractères'),
  
  body('type')
    .optional()
    .isIn(['text', 'image', 'file'])
    .withMessage('Type de message invalide'),
  
  handleValidationErrors
];

// Validations pour les paramètres d'URL
const validateObjectId = [
  param('id')
    .isMongoId()
    .withMessage('ID invalide'),
  
  handleValidationErrors
];

// Validations pour les requêtes de recherche
const validateSearch = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Le numéro de page doit être un entier positif'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('La limite doit être entre 1 et 50'),
  
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Le prix minimum doit être positif'),
  
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Le prix maximum doit être positif'),
  
  query('bedrooms')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Le nombre de chambres doit être un entier positif'),
  
  query('bathrooms')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Le nombre de salles de bain doit être un entier positif'),
  
  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateProperty,
  validateReservation,
  validateMessage,
  validateObjectId,
  validateSearch,
  handleValidationErrors
};
