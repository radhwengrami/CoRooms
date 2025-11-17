const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const {
  createReservation,
  getMyReservations,
  getPropertyReservations,
  getReservation,
  updateReservationStatus,
  createPaymentIntent,
  confirmPayment,
  addReview
} = require('../controllers/reservationController');

const { authenticate, authorize } = require('../middleware/auth');
const {
  validateReservation,
  validateObjectId,
  handleValidationErrors
} = require('../middleware/validation');

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Routes pour créer et gérer les réservations
router.post('/', validateReservation, createReservation);
router.get('/my-reservations', getMyReservations);
router.get('/property-reservations', authorize('proprietaire', 'admin'), getPropertyReservations);
router.get('/:id', validateObjectId, getReservation);

// Routes pour la gestion du statut
router.put('/:id/status', validateObjectId, updateReservationStatus);

// Routes pour les paiements
router.post('/:id/create-payment-intent', validateObjectId, createPaymentIntent);
router.post('/:id/confirm-payment', validateObjectId, confirmPayment);

// Route pour les avis
router.post('/:id/review', validateObjectId, [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('La note doit être entre 1 et 5'),
  body('comment')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Le commentaire ne peut pas dépasser 1000 caractères'),
  handleValidationErrors
], addReview);

module.exports = router;
