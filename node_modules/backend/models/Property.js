const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const propertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre est requis'],
    trim: true,
    maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères']
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    maxlength: [2000, 'La description ne peut pas dépasser 2000 caractères']
  },
  type: {
    type: String,
    required: [true, 'Le type de propriété est requis'],
    enum: ['maison', 'appartement', 'villa', 'studio', 'duplex', 'penthouse', 'terrain']
  },
  category: {
    type: String,
    required: [true, 'La catégorie est requise'],
    enum: ['vente', 'location', 'location_courte']
  },
  price: {
    type: Number,
    required: [true, 'Le prix est requis'],
    min: [0, 'Le prix ne peut pas être négatif']
  },
  currency: {
    type: String,
    enum: ['TND', 'EUR', 'USD'],
    default: 'TND'
  },
  location: {
    address: {
      type: String,
      required: [true, 'L\'adresse est requise']
    },
    city: {
      type: String,
      required: [true, 'La ville est requise']
    },
    region: {
      type: String,
      required: [true, 'La région est requise']
    },
    postalCode: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  features: {
    bedrooms: {
      type: Number,
      min: [0, 'Le nombre de chambres ne peut pas être négatif']
    },
    bathrooms: {
      type: Number,
      min: [0, 'Le nombre de salles de bain ne peut pas être négatif']
    },
    area: {
      type: Number,
      required: [true, 'La superficie est requise'],
      min: [1, 'La superficie doit être positive']
    },
    floor: Number,
    totalFloors: Number,
    parking: {
      type: Boolean,
      default: false
    },
    garden: {
      type: Boolean,
      default: false
    },
    pool: {
      type: Boolean,
      default: false
    },
    balcony: {
      type: Boolean,
      default: false
    },
    furnished: {
      type: Boolean,
      default: false
    }
  },
  amenities: [{
    type: String,
    enum: [
      'climatisation', 'chauffage', 'internet', 'cable_tv', 'lave_linge',
      'lave_vaisselle', 'cuisine_equipee', 'ascenseur', 'gardien',
      'interphone', 'alarme', 'camera_surveillance'
    ]
  }],
  images: [{
    url: {
      type: String,
      required: true
    },
    publicId: String,
    caption: String,
    isMain: {
      type: Boolean,
      default: false
    }
  }],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Le propriétaire est requis']
  },
  status: {
    type: String,
    enum: ['disponible', 'reserve', 'loue', 'vendu', 'hors_ligne'],
    default: 'disponible'
  },
  availability: {
    from: Date,
    to: Date
  },
  rules: {
    petsAllowed: {
      type: Boolean,
      default: false
    },
    smokingAllowed: {
      type: Boolean,
      default: false
    },
    eventsAllowed: {
      type: Boolean,
      default: false
    },
    maxGuests: Number
  },
  views: {
    type: Number,
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  isPromoted: {
    type: Boolean,
    default: false
  },
  promotedUntil: Date,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual pour l'image principale
propertySchema.virtual('mainImage').get(function() {
  const mainImg = this.images.find(img => img.isMain);
  return mainImg ? mainImg.url : (this.images[0] ? this.images[0].url : null);
});

// Virtual pour le prix formaté
propertySchema.virtual('formattedPrice').get(function() {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: this.currency
  }).format(this.price);
});

// Index pour améliorer les performances de recherche
propertySchema.index({ 'location.city': 1, type: 1, category: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ owner: 1 });
propertySchema.index({ status: 1 });
propertySchema.index({ 'location.coordinates': '2dsphere' });

// Middleware pour incrémenter les vues
propertySchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Ajouter le plugin de pagination
propertySchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Property', propertySchema);
