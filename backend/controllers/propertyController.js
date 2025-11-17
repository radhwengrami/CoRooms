const Property = require('../models/Property');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');

// @desc    Obtenir toutes les propriétés avec filtres et pagination
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      type,
      category,
      city,
      region,
      minPrice,
      maxPrice,
      bedrooms,
      bathrooms,
      minArea,
      maxArea,
      amenities,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Construire le filtre
    const filter = { isActive: true, status: 'disponible' };

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (region) filter['location.region'] = new RegExp(region, 'i');
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (bedrooms) filter['features.bedrooms'] = { $gte: Number(bedrooms) };
    if (bathrooms) filter['features.bathrooms'] = { $gte: Number(bathrooms) };
    
    if (minArea || maxArea) {
      filter['features.area'] = {};
      if (minArea) filter['features.area'].$gte = Number(minArea);
      if (maxArea) filter['features.area'].$lte = Number(maxArea);
    }

    if (amenities) {
      const amenitiesList = amenities.split(',');
      filter.amenities = { $in: amenitiesList };
    }

    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'location.address': new RegExp(search, 'i') },
        { 'location.city': new RegExp(search, 'i') }
      ];
    }

    // Options de pagination
    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { [sortBy]: sortOrder === 'desc' ? -1 : 1 },
      populate: {
        path: 'owner',
        select: 'firstName lastName avatar phone'
      }
    };

    // Exécuter la requête avec pagination
    const result = await Property.paginate(filter, options);

    res.status(200).json({
      success: true,
      data: result.docs,
      pagination: {
        currentPage: result.page,
        totalPages: result.totalPages,
        totalProperties: result.totalDocs,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des propriétés:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des propriétés'
    });
  }
};

// @desc    Obtenir une propriété par ID
// @route   GET /api/properties/:id
// @access  Public
const getProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('owner', 'firstName lastName avatar phone email role')
      .populate({
        path: 'reviews',
        populate: {
          path: 'client',
          select: 'firstName lastName avatar'
        }
      });

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Propriété non trouvée'
      });
    }

    // Incrémenter les vues si l'utilisateur n'est pas le propriétaire
    if (!req.user || req.user._id.toString() !== property.owner._id.toString()) {
      await property.incrementViews();
    }

    res.status(200).json({
      success: true,
      data: property
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de la propriété:', error);
    
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Propriété non trouvée'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Créer une nouvelle propriété
// @route   POST /api/properties
// @access  Private (Propriétaire, Admin)
const createProperty = async (req, res) => {
  try {
    // Ajouter l'ID du propriétaire
    req.body.owner = req.user._id;

    // Gérer l'upload des images
    let images = [];
    if (req.files && req.files.length > 0) {
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        
        try {
          const result = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
              {
                resource_type: 'image',
                folder: 'properties',
                transformation: [
                  { width: 1200, height: 800, crop: 'fill' },
                  { quality: 'auto', fetch_format: 'auto' }
                ]
              },
              (error, result) => {
                if (error) reject(error);
                else resolve(result);
              }
            ).end(file.buffer);
          });

          images.push({
            url: result.secure_url,
            publicId: result.public_id,
            isMain: i === 0 // La première image est l'image principale
          });
        } catch (uploadError) {
          console.error('Erreur upload image:', uploadError);
        }
      }
    }

    req.body.images = images;

    const property = await Property.create(req.body);
    
    // Populer les données du propriétaire
    await property.populate('owner', 'firstName lastName avatar phone');

    res.status(201).json({
      success: true,
      message: 'Propriété créée avec succès',
      data: property
    });
  } catch (error) {
    console.error('Erreur lors de la création de la propriété:', error);
    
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
      message: 'Erreur serveur lors de la création de la propriété'
    });
  }
};

// @desc    Mettre à jour une propriété
// @route   PUT /api/properties/:id
// @access  Private (Propriétaire de la propriété, Admin)
const updateProperty = async (req, res) => {
  try {
    let property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Propriété non trouvée'
      });
    }

    // Vérifier les permissions
    if (property.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à modifier cette propriété'
      });
    }

    // Gérer les nouvelles images si présentes
    if (req.files && req.files.length > 0) {
      let newImages = [];
      
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        
        try {
          const result = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_stream(
              {
                resource_type: 'image',
                folder: 'properties',
                transformation: [
                  { width: 1200, height: 800, crop: 'fill' },
                  { quality: 'auto', fetch_format: 'auto' }
                ]
              },
              (error, result) => {
                if (error) reject(error);
                else resolve(result);
              }
            ).end(file.buffer);
          });

          newImages.push({
            url: result.secure_url,
            publicId: result.public_id,
            isMain: property.images.length === 0 && i === 0
          });
        } catch (uploadError) {
          console.error('Erreur upload image:', uploadError);
        }
      }

      // Ajouter les nouvelles images aux existantes
      req.body.images = [...property.images, ...newImages];
    }

    property = await Property.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('owner', 'firstName lastName avatar phone');

    res.status(200).json({
      success: true,
      message: 'Propriété mise à jour avec succès',
      data: property
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la propriété:', error);
    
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
      message: 'Erreur serveur lors de la mise à jour'
    });
  }
};

// @desc    Supprimer une propriété
// @route   DELETE /api/properties/:id
// @access  Private (Propriétaire de la propriété, Admin)
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Propriété non trouvée'
      });
    }

    // Vérifier les permissions
    if (property.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à supprimer cette propriété'
      });
    }

    // Supprimer les images de Cloudinary
    for (const image of property.images) {
      if (image.publicId) {
        try {
          await cloudinary.uploader.destroy(image.publicId);
        } catch (error) {
          console.error('Erreur suppression image Cloudinary:', error);
        }
      }
    }

    await Property.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Propriété supprimée avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la propriété:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression'
    });
  }
};

// @desc    Obtenir les propriétés de l'utilisateur connecté
// @route   GET /api/properties/my-properties
// @access  Private
const getMyProperties = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const filter = { owner: req.user._id };
    if (status) filter.status = status;

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 }
    };

    const result = await Property.paginate(filter, options);

    res.status(200).json({
      success: true,
      data: result.docs,
      pagination: {
        currentPage: result.page,
        totalPages: result.totalPages,
        totalProperties: result.totalDocs,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage
      }
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des propriétés:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Supprimer une image de propriété
// @route   DELETE /api/properties/:id/images/:imageId
// @access  Private (Propriétaire de la propriété)
const deletePropertyImage = async (req, res) => {
  try {
    const { id, imageId } = req.params;
    
    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Propriété non trouvée'
      });
    }

    // Vérifier les permissions
    if (property.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    // Trouver l'image à supprimer
    const imageIndex = property.images.findIndex(img => img._id.toString() === imageId);
    
    if (imageIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Image non trouvée'
      });
    }

    const imageToDelete = property.images[imageIndex];

    // Supprimer de Cloudinary
    if (imageToDelete.publicId) {
      try {
        await cloudinary.uploader.destroy(imageToDelete.publicId);
      } catch (error) {
        console.error('Erreur suppression Cloudinary:', error);
      }
    }

    // Supprimer de la base de données
    property.images.splice(imageIndex, 1);
    
    // Si c'était l'image principale et qu'il reste des images, définir la première comme principale
    if (imageToDelete.isMain && property.images.length > 0) {
      property.images[0].isMain = true;
    }

    await property.save();

    res.status(200).json({
      success: true,
      message: 'Image supprimée avec succès',
      data: property
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'image:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

module.exports = {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyProperties,
  deletePropertyImage
};
