const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const reservationSchema = new mongoose.Schema({
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: [true, 'La propriété est requise']
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Le client est requis']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Le propriétaire est requis']
  },
  type: {
    type: String,
    enum: ['visite', 'reservation', 'achat'],
    required: [true, 'Le type de réservation est requis']
  },
  dates: {
    checkIn: {
      type: Date,
      required: function() {
        return this.type === 'reservation';
      }
    },
    checkOut: {
      type: Date,
      required: function() {
        return this.type === 'reservation';
      }
    },
    visitDate: {
      type: Date,
      required: function() {
        return this.type === 'visite';
      }
    }
  },
  guests: {
    adults: {
      type: Number,
      default: 1,
      min: [1, 'Au moins un adulte est requis']
    },
    children: {
      type: Number,
      default: 0,
      min: [0, 'Le nombre d\'enfants ne peut pas être négatif']
    }
  },
  pricing: {
    basePrice: {
      type: Number,
      required: [true, 'Le prix de base est requis']
    },
    taxes: {
      type: Number,
      default: 0
    },
    fees: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    totalPrice: {
      type: Number,
      required: [true, 'Le prix total est requis']
    },
    currency: {
      type: String,
      enum: ['TND', 'EUR', 'USD'],
      default: 'TND'
    }
  },
  payment: {
    method: {
      type: String,
      enum: ['stripe', 'paypal', 'bank_transfer', 'cash', 'pending'],
      default: 'pending'
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'partially_paid', 'failed', 'refunded'],
      default: 'pending'
    },
    transactionId: String,
    paidAmount: {
      type: Number,
      default: 0
    },
    paymentDate: Date,
    refundAmount: {
      type: Number,
      default: 0
    },
    refundDate: Date
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'],
    default: 'pending'
  },
  messages: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true,
      maxlength: [500, 'Le message ne peut pas dépasser 500 caractères']
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    isRead: {
      type: Boolean,
      default: false
    }
  }],
  specialRequests: {
    type: String,
    maxlength: [1000, 'Les demandes spéciales ne peuvent pas dépasser 1000 caractères']
  },
  cancellation: {
    reason: String,
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cancelledAt: Date,
    refundAmount: Number
  },
  review: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: [1000, 'Le commentaire ne peut pas dépasser 1000 caractères']
    },
    reviewDate: Date
  },
  notifications: {
    emailSent: {
      type: Boolean,
      default: false
    },
    smsSent: {
      type: Boolean,
      default: false
    },
    reminderSent: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual pour calculer la durée du séjour
reservationSchema.virtual('duration').get(function() {
  if (this.dates.checkIn && this.dates.checkOut) {
    const diffTime = Math.abs(this.dates.checkOut - this.dates.checkIn);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  return 0;
});

// Virtual pour le nombre total d'invités
reservationSchema.virtual('totalGuests').get(function() {
  return this.guests.adults + this.guests.children;
});

// Validation pour s'assurer que checkOut est après checkIn
reservationSchema.pre('save', function(next) {
  if (this.dates.checkIn && this.dates.checkOut && this.dates.checkOut <= this.dates.checkIn) {
    next(new Error('La date de départ doit être après la date d\'arrivée'));
  }
  next();
});

// Index pour améliorer les performances
reservationSchema.index({ property: 1, 'dates.checkIn': 1, 'dates.checkOut': 1 });
reservationSchema.index({ client: 1, status: 1 });
reservationSchema.index({ owner: 1, status: 1 });
reservationSchema.index({ 'payment.status': 1 });

// Ajouter le plugin de pagination
reservationSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Reservation', reservationSchema);
