const Reservation = require('../models/Reservation');
const Property = require('../models/Property');
const User = require('../models/User');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// @desc    Créer une nouvelle réservation
// @route   POST /api/reservations
// @access  Private
const createReservation = async (req, res) => {
  try {
    const {
      property: propertyId,
      type,
      dates,
      guests,
      specialRequests
    } = req.body;

    // Vérifier que la propriété existe
    const property = await Property.findById(propertyId).populate('owner');
    
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Propriété non trouvée'
      });
    }

    if (property.status !== 'disponible') {
      return res.status(400).json({
        success: false,
        message: 'Cette propriété n\'est pas disponible'
      });
    }

    // Vérifier que l'utilisateur n'est pas le propriétaire
    if (property.owner._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas réserver votre propre propriété'
      });
    }

    // Vérifier la disponibilité pour les réservations
    if (type === 'reservation') {
      const { checkIn, checkOut } = dates;
      
      const conflictingReservations = await Reservation.find({
        property: propertyId,
        status: { $in: ['confirmed', 'pending'] },
        $or: [
          {
            'dates.checkIn': { $lte: new Date(checkOut) },
            'dates.checkOut': { $gte: new Date(checkIn) }
          }
        ]
      });

      if (conflictingReservations.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Ces dates ne sont pas disponibles'
        });
      }
    }

    // Calculer le prix
    let pricing = {
      basePrice: property.price,
      taxes: 0,
      fees: 0,
      discount: 0,
      currency: property.currency
    };

    if (type === 'reservation') {
      const checkIn = new Date(dates.checkIn);
      const checkOut = new Date(dates.checkOut);
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      
      pricing.basePrice = property.price * nights;
      pricing.taxes = pricing.basePrice * 0.1; // 10% de taxes
      pricing.fees = 50; // Frais de service fixes
    } else if (type === 'visite') {
      pricing.basePrice = 0; // Les visites sont gratuites
    }

    pricing.totalPrice = pricing.basePrice + pricing.taxes + pricing.fees - pricing.discount;

    // Créer la réservation
    const reservation = await Reservation.create({
      property: propertyId,
      client: req.user._id,
      owner: property.owner._id,
      type,
      dates,
      guests: guests || { adults: 1, children: 0 },
      pricing,
      specialRequests
    });

    // Populer les données
    await reservation.populate([
      {
        path: 'property',
        select: 'title images location price type'
      },
      {
        path: 'client',
        select: 'firstName lastName email phone avatar'
      },
      {
        path: 'owner',
        select: 'firstName lastName email phone avatar'
      }
    ]);

    res.status(201).json({
      success: true,
      message: 'Réservation créée avec succès',
      data: reservation
    });
  } catch (error) {
    console.error('Erreur lors de la création de la réservation:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Erreurs de validation',
        errors: messages
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création de la réservation'
    });
  }
};

// @desc    Obtenir les réservations de l'utilisateur
// @route   GET /api/reservations/my-reservations
// @access  Private
const getMyReservations = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type } = req.query;

    const filter = { client: req.user._id };
    if (status) filter.status = status;
    if (type) filter.type = type;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      populate: [
        {
          path: 'property',
          select: 'title images location price type category'
        },
        {
          path: 'owner',
          select: 'firstName lastName avatar phone'
        }
      ]
    };

    const result = await Reservation.paginate(filter, options);

    res.status(200).json({
      success: true,
      data: result.docs,
      pagination: {
        currentPage: result.page,
        totalPages: result.totalPages,
        totalReservations: result.totalDocs,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des réservations:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Obtenir les réservations pour les propriétés du propriétaire
// @route   GET /api/reservations/property-reservations
// @access  Private (Propriétaire)
const getPropertyReservations = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, type, propertyId } = req.query;

    const filter = { owner: req.user._id };
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (propertyId) filter.property = propertyId;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      populate: [
        {
          path: 'property',
          select: 'title images location price type category'
        },
        {
          path: 'client',
          select: 'firstName lastName avatar phone email'
        }
      ]
    };

    const result = await Reservation.paginate(filter, options);

    res.status(200).json({
      success: true,
      data: result.docs,
      pagination: {
        currentPage: result.page,
        totalPages: result.totalPages,
        totalReservations: result.totalDocs,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des réservations:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Obtenir une réservation par ID
// @route   GET /api/reservations/:id
// @access  Private
const getReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('property')
      .populate('client', 'firstName lastName avatar phone email')
      .populate('owner', 'firstName lastName avatar phone email');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    // Vérifier que l'utilisateur est autorisé à voir cette réservation
    if (
      reservation.client._id.toString() !== req.user._id.toString() &&
      reservation.owner._id.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à voir cette réservation'
      });
    }

    res.status(200).json({
      success: true,
      data: reservation
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la réservation:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Mettre à jour le statut d'une réservation
// @route   PUT /api/reservations/:id/status
// @access  Private
const updateReservationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const reservation = await Reservation.findById(req.params.id)
      .populate('property')
      .populate('client', 'firstName lastName email')
      .populate('owner', 'firstName lastName email');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    // Vérifier les permissions
    const isOwner = reservation.owner._id.toString() === req.user._id.toString();
    const isClient = reservation.client._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isClient && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à modifier cette réservation'
      });
    }

    // Règles de changement de statut
    const allowedTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['completed', 'cancelled', 'no_show'],
      cancelled: [], // Une réservation annulée ne peut plus changer
      completed: [],
      no_show: []
    };

    if (!allowedTransitions[reservation.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Impossible de passer de "${reservation.status}" à "${status}"`
      });
    }

    // Seul le propriétaire peut confirmer ou marquer comme no_show
    if (['confirmed', 'no_show'].includes(status) && !isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Seul le propriétaire peut effectuer cette action'
      });
    }

    reservation.status = status;

    // Gérer l'annulation
    if (status === 'cancelled') {
      reservation.cancellation = {
        reason: req.body.reason || 'Aucune raison fournie',
        cancelledBy: req.user._id,
        cancelledAt: new Date()
      };

      // Calculer le remboursement si applicable
      if (reservation.payment.status === 'paid') {
        const now = new Date();
        const checkIn = new Date(reservation.dates.checkIn);
        const daysUntilCheckIn = Math.ceil((checkIn - now) / (1000 * 60 * 60 * 24));

        let refundPercentage = 0;
        if (daysUntilCheckIn >= 7) {
          refundPercentage = 100; // Remboursement complet si annulation 7 jours avant
        } else if (daysUntilCheckIn >= 3) {
          refundPercentage = 50; // 50% si annulation 3-6 jours avant
        }

        reservation.cancellation.refundAmount = (reservation.pricing.totalPrice * refundPercentage) / 100;
      }
    }

    await reservation.save();

    res.status(200).json({
      success: true,
      message: 'Statut de la réservation mis à jour',
      data: reservation
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Créer une session de paiement Stripe
// @route   POST /api/reservations/:id/create-payment-intent
// @access  Private
const createPaymentIntent = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('property', 'title')
      .populate('client', 'firstName lastName email');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    // Vérifier que l'utilisateur est le client de cette réservation
    if (reservation.client._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    // Vérifier que le paiement n'est pas déjà effectué
    if (reservation.payment.status === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Cette réservation est déjà payée'
      });
    }

    // Créer l'intention de paiement Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(reservation.pricing.totalPrice * 100), // Stripe utilise les centimes
      currency: reservation.pricing.currency.toLowerCase(),
      metadata: {
        reservationId: reservation._id.toString(),
        propertyTitle: reservation.property.title,
        clientEmail: reservation.client.email
      },
      description: `Réservation - ${reservation.property.title}`
    });

    // Mettre à jour la réservation avec l'ID de transaction
    reservation.payment.transactionId = paymentIntent.id;
    reservation.payment.method = 'stripe';
    await reservation.save();

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    });
  } catch (error) {
    console.error('Erreur lors de la création du paiement:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du paiement'
    });
  }
};

// @desc    Confirmer le paiement
// @route   POST /api/reservations/:id/confirm-payment
// @access  Private
const confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    // Vérifier le paiement avec Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status === 'succeeded') {
      reservation.payment.status = 'paid';
      reservation.payment.paidAmount = reservation.pricing.totalPrice;
      reservation.payment.paymentDate = new Date();
      reservation.status = 'confirmed';
      
      await reservation.save();

      res.status(200).json({
        success: true,
        message: 'Paiement confirmé avec succès',
        data: reservation
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Le paiement n\'a pas été confirmé'
      });
    }
  } catch (error) {
    console.error('Erreur lors de la confirmation du paiement:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Ajouter un avis sur une réservation
// @route   POST /api/reservations/:id/review
// @access  Private (Client uniquement)
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      });
    }

    // Vérifier que l'utilisateur est le client
    if (reservation.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Seul le client peut laisser un avis'
      });
    }

    // Vérifier que la réservation est terminée
    if (reservation.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez laisser un avis que pour une réservation terminée'
      });
    }

    // Vérifier qu'il n'y a pas déjà un avis
    if (reservation.review.rating) {
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà laissé un avis pour cette réservation'
      });
    }

    reservation.review = {
      rating,
      comment,
      reviewDate: new Date()
    };

    await reservation.save();

    // Mettre à jour la note moyenne de la propriété
    const property = await Property.findById(reservation.property);
    const reservationsWithReviews = await Reservation.find({
      property: reservation.property,
      'review.rating': { $exists: true }
    });

    const totalRating = reservationsWithReviews.reduce((sum, res) => sum + res.review.rating, 0);
    const averageRating = totalRating / reservationsWithReviews.length;

    property.rating.average = averageRating;
    property.rating.count = reservationsWithReviews.length;
    await property.save();

    res.status(200).json({
      success: true,
      message: 'Avis ajouté avec succès',
      data: reservation
    });
  } catch (error) {
    console.error('Erreur lors de l\'ajout de l\'avis:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  getPropertyReservations,
  getReservation,
  updateReservationStatus,
  createPaymentIntent,
  confirmPayment,
  addReview
};
