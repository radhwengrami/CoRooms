const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const Property = require('../models/Property');
const cloudinary = require('../config/cloudinary');

// @desc    Obtenir ou créer une conversation
// @route   POST /api/messages/conversations
// @access  Private
const getOrCreateConversation = async (req, res) => {
  try {
    const { participantId, propertyId, type = 'property_inquiry' } = req.body;

    // Vérifier que le participant existe
    const participant = await User.findById(participantId);
    if (!participant) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Vérifier que l'utilisateur ne tente pas de créer une conversation avec lui-même
    if (participantId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas créer une conversation avec vous-même'
      });
    }

    // Chercher une conversation existante
    let conversation = await Conversation.findOne({
      'participants.user': { $all: [req.user._id, participantId] },
      property: propertyId || { $exists: false }
    }).populate([
      {
        path: 'participants.user',
        select: 'firstName lastName avatar role'
      },
      {
        path: 'property',
        select: 'title images price location'
      },
      {
        path: 'lastMessage'
      }
    ]);

    // Si aucune conversation n'existe, en créer une nouvelle
    if (!conversation) {
      const conversationData = {
        participants: [
          {
            user: req.user._id,
            role: req.user.role === 'proprietaire' ? 'proprietaire' : 'client'
          },
          {
            user: participantId,
            role: participant.role === 'proprietaire' ? 'proprietaire' : 'client'
          }
        ],
        type
      };

      if (propertyId) {
        const property = await Property.findById(propertyId);
        if (!property) {
          return res.status(404).json({
            success: false,
            message: 'Propriété non trouvée'
          });
        }
        
        conversationData.property = propertyId;
        conversationData.metadata = {
          propertyTitle: property.title,
          propertyPrice: property.price
        };
      }

      conversation = await Conversation.create(conversationData);
      
      // Populer les données
      await conversation.populate([
        {
          path: 'participants.user',
          select: 'firstName lastName avatar role'
        },
        {
          path: 'property',
          select: 'title images price location'
        }
      ]);
    }

    res.status(200).json({
      success: true,
      data: conversation
    });
  } catch (error) {
    console.error('Erreur lors de la création/récupération de la conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Obtenir les conversations de l'utilisateur
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const conversations = await Conversation.find({
      'participants.user': req.user._id,
      status: 'active'
    })
    .populate([
      {
        path: 'participants.user',
        select: 'firstName lastName avatar role'
      },
      {
        path: 'property',
        select: 'title images price location'
      },
      {
        path: 'lastMessage',
        populate: {
          path: 'sender',
          select: 'firstName lastName avatar'
        }
      }
    ])
    .sort({ lastActivity: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    // Calculer le nombre de messages non lus pour chaque conversation
    const conversationsWithUnread = conversations.map(conv => {
      const unreadCount = conv.unreadCount.get(req.user._id.toString()) || 0;
      return {
        ...conv.toObject(),
        unreadCount
      };
    });

    res.status(200).json({
      success: true,
      data: conversationsWithUnread
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des conversations:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Obtenir les messages d'une conversation
// @route   GET /api/messages/conversations/:conversationId/messages
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Vérifier que l'utilisateur fait partie de la conversation
    const conversation = await Conversation.findById(conversationId);
    
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation non trouvée'
      });
    }

    const isParticipant = conversation.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé à cette conversation'
      });
    }

    // Récupérer les messages
    const messages = await Message.find({
      conversation: conversationId,
      isDeleted: false
    })
    .populate('sender', 'firstName lastName avatar')
    .populate('replyTo')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    // Marquer les messages comme lus
    await conversation.markAsRead(req.user._id);

    res.status(200).json({
      success: true,
      data: messages.reverse() // Inverser pour avoir l'ordre chronologique
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des messages:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Envoyer un message
// @route   POST /api/messages/conversations/:conversationId/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content, type = 'text', replyTo } = req.body;

    // Vérifier que la conversation existe et que l'utilisateur en fait partie
    const conversation = await Conversation.findById(conversationId);
    
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation non trouvée'
      });
    }

    const isParticipant = conversation.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé à cette conversation'
      });
    }

    // Trouver le destinataire
    const receiver = conversation.participants.find(
      p => p.user.toString() !== req.user._id.toString()
    );

    if (!receiver) {
      return res.status(400).json({
        success: false,
        message: 'Destinataire non trouvé'
      });
    }

    // Préparer le contenu du message
    let messageContent = { text: content.text };

    // Gérer l'upload de fichiers/images
    if (req.files && req.files.length > 0) {
      const uploadedFiles = [];
      
      for (const file of req.files) {
        try {
          const result = await new Promise((resolve, reject) => {
            const uploadOptions = {
              folder: 'messages',
              resource_type: 'auto'
            };

            // Optimiser les images
            if (file.mimetype.startsWith('image/')) {
              uploadOptions.transformation = [
                { width: 800, height: 600, crop: 'limit' },
                { quality: 'auto', fetch_format: 'auto' }
              ];
            }

            cloudinary.uploader.upload_stream(
              uploadOptions,
              (error, result) => {
                if (error) reject(error);
                else resolve(result);
              }
            ).end(file.buffer);
          });

          const fileData = {
            url: result.secure_url,
            publicId: result.public_id,
            filename: file.originalname,
            size: file.size,
            mimeType: file.mimetype
          };

          if (file.mimetype.startsWith('image/')) {
            if (!messageContent.images) messageContent.images = [];
            messageContent.images.push(fileData);
          } else {
            if (!messageContent.files) messageContent.files = [];
            messageContent.files.push(fileData);
          }

          uploadedFiles.push(fileData);
        } catch (uploadError) {
          console.error('Erreur upload fichier:', uploadError);
        }
      }
    }

    // Créer le message
    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      receiver: receiver.user,
      content: messageContent,
      type,
      replyTo: replyTo || undefined
    });

    // Populer les données
    await message.populate([
      {
        path: 'sender',
        select: 'firstName lastName avatar'
      },
      {
        path: 'replyTo',
        populate: {
          path: 'sender',
          select: 'firstName lastName'
        }
      }
    ]);

    // Mettre à jour la conversation
    conversation.lastMessage = message._id;
    conversation.lastActivity = new Date();
    await conversation.incrementUnreadCount(receiver.user);

    // Émettre le message via Socket.io (sera géré dans le serveur Socket.io)
    req.app.get('io').to(`conversation_${conversationId}`).emit('newMessage', message);

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi du message:', error);
    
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
      message: 'Erreur serveur lors de l\'envoi du message'
    });
  }
};

// @desc    Marquer un message comme lu
// @route   PUT /api/messages/:messageId/read
// @access  Private
const markMessageAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      });
    }

    // Vérifier que l'utilisateur est le destinataire
    if (message.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé'
      });
    }

    message.status = 'read';
    message.readAt = new Date();
    await message.save();

    // Émettre l'événement de lecture via Socket.io
    req.app.get('io').to(`user_${message.sender}`).emit('messageRead', {
      messageId: message._id,
      readAt: message.readAt
    });

    res.status(200).json({
      success: true,
      message: 'Message marqué comme lu'
    });
  } catch (error) {
    console.error('Erreur lors du marquage comme lu:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Supprimer un message
// @route   DELETE /api/messages/:messageId
// @access  Private
const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      });
    }

    // Vérifier que l'utilisateur est l'expéditeur
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Seul l\'expéditeur peut supprimer ce message'
      });
    }

    // Supprimer les fichiers de Cloudinary
    if (message.content.images) {
      for (const image of message.content.images) {
        if (image.publicId) {
          try {
            await cloudinary.uploader.destroy(image.publicId);
          } catch (error) {
            console.error('Erreur suppression image:', error);
          }
        }
      }
    }

    if (message.content.files) {
      for (const file of message.content.files) {
        if (file.publicId) {
          try {
            await cloudinary.uploader.destroy(file.publicId);
          } catch (error) {
            console.error('Erreur suppression fichier:', error);
          }
        }
      }
    }

    message.isDeleted = true;
    message.deletedAt = new Date();
    message.content = { text: 'Ce message a été supprimé' };
    await message.save();

    // Émettre l'événement de suppression via Socket.io
    req.app.get('io').to(`conversation_${message.conversation}`).emit('messageDeleted', {
      messageId: message._id
    });

    res.status(200).json({
      success: true,
      message: 'Message supprimé avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la suppression du message:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

// @desc    Archiver une conversation
// @route   PUT /api/messages/conversations/:conversationId/archive
// @access  Private
const archiveConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const conversation = await Conversation.findById(conversationId);
    
    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation non trouvée'
      });
    }

    // Vérifier que l'utilisateur fait partie de la conversation
    const isParticipant = conversation.participants.some(
      p => p.user.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      });
    }

    conversation.status = 'archived';
    await conversation.save();

    res.status(200).json({
      success: true,
      message: 'Conversation archivée avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de l\'archivage:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

module.exports = {
  getOrCreateConversation,
  getConversations,
  getMessages,
  sendMessage,
  markMessageAsRead,
  deleteMessage,
  archiveConversation
};
