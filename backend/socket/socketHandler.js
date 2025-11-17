const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');

// Authentification Socket.io
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return next(new Error('Token d\'authentification requis'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user || !user.isActive) {
      return next(new Error('Utilisateur non trouvé ou inactif'));
    }

    socket.userId = user._id.toString();
    socket.user = user;
    next();
  } catch (error) {
    console.error('Erreur authentification Socket:', error);
    next(new Error('Token invalide'));
  }
};

// Gestionnaire des événements Socket.io
const handleSocketConnection = (io) => {
  // Map pour suivre les utilisateurs connectés
  const connectedUsers = new Map();

  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`Utilisateur connecté: ${socket.user.firstName} ${socket.user.lastName} (${socket.userId})`);
    
    // Ajouter l'utilisateur à la map des connectés
    connectedUsers.set(socket.userId, {
      socketId: socket.id,
      user: socket.user,
      lastSeen: new Date()
    });

    // Rejoindre la room personnelle de l'utilisateur
    socket.join(`user_${socket.userId}`);

    // Émettre le statut en ligne aux autres utilisateurs
    socket.broadcast.emit('userOnline', {
      userId: socket.userId,
      user: {
        firstName: socket.user.firstName,
        lastName: socket.user.lastName,
        avatar: socket.user.avatar
      }
    });

    // Rejoindre les conversations de l'utilisateur
    socket.on('joinConversations', async () => {
      try {
        const conversations = await Conversation.find({
          'participants.user': socket.userId,
          status: 'active'
        }).select('_id');

        conversations.forEach(conv => {
          socket.join(`conversation_${conv._id}`);
        });

        console.log(`Utilisateur ${socket.userId} a rejoint ${conversations.length} conversations`);
      } catch (error) {
        console.error('Erreur lors du join des conversations:', error);
      }
    });

    // Rejoindre une conversation spécifique
    socket.on('joinConversation', async (conversationId) => {
      try {
        const conversation = await Conversation.findById(conversationId);
        
        if (!conversation) {
          socket.emit('error', { message: 'Conversation non trouvée' });
          return;
        }

        // Vérifier que l'utilisateur fait partie de la conversation
        const isParticipant = conversation.participants.some(
          p => p.user.toString() === socket.userId
        );

        if (!isParticipant) {
          socket.emit('error', { message: 'Accès refusé à cette conversation' });
          return;
        }

        socket.join(`conversation_${conversationId}`);
        
        // Marquer les messages comme lus
        await conversation.markAsRead(socket.userId);
        
        console.log(`Utilisateur ${socket.userId} a rejoint la conversation ${conversationId}`);
        
        // Notifier les autres participants que l'utilisateur est en ligne dans cette conversation
        socket.to(`conversation_${conversationId}`).emit('userJoinedConversation', {
          userId: socket.userId,
          conversationId,
          user: {
            firstName: socket.user.firstName,
            lastName: socket.user.lastName,
            avatar: socket.user.avatar
          }
        });
      } catch (error) {
        console.error('Erreur lors du join conversation:', error);
        socket.emit('error', { message: 'Erreur serveur' });
      }
    });

    // Quitter une conversation
    socket.on('leaveConversation', (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
      
      // Notifier les autres participants
      socket.to(`conversation_${conversationId}`).emit('userLeftConversation', {
        userId: socket.userId,
        conversationId
      });
      
      console.log(`Utilisateur ${socket.userId} a quitté la conversation ${conversationId}`);
    });

    // Envoyer un message en temps réel
    socket.on('sendMessage', async (data) => {
      try {
        const { conversationId, content, type = 'text', replyTo } = data;

        // Vérifier que la conversation existe et que l'utilisateur en fait partie
        const conversation = await Conversation.findById(conversationId);
        
        if (!conversation) {
          socket.emit('error', { message: 'Conversation non trouvée' });
          return;
        }

        const isParticipant = conversation.participants.some(
          p => p.user.toString() === socket.userId
        );

        if (!isParticipant) {
          socket.emit('error', { message: 'Accès refusé à cette conversation' });
          return;
        }

        // Trouver le destinataire
        const receiver = conversation.participants.find(
          p => p.user.toString() !== socket.userId
        );

        if (!receiver) {
          socket.emit('error', { message: 'Destinataire non trouvé' });
          return;
        }

        // Créer le message
        const message = await Message.create({
          conversation: conversationId,
          sender: socket.userId,
          receiver: receiver.user,
          content: { text: content },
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

        // Émettre le message à tous les participants de la conversation
        io.to(`conversation_${conversationId}`).emit('newMessage', {
          message,
          conversationId
        });

        // Notifier le destinataire s'il n'est pas dans la conversation
        const receiverConnection = connectedUsers.get(receiver.user.toString());
        if (receiverConnection) {
          io.to(`user_${receiver.user}`).emit('newMessageNotification', {
            message,
            conversation: {
              _id: conversation._id,
              participants: conversation.participants,
              property: conversation.property
            }
          });
        }

        console.log(`Message envoyé dans la conversation ${conversationId} par ${socket.userId}`);
      } catch (error) {
        console.error('Erreur lors de l\'envoi du message:', error);
        socket.emit('error', { message: 'Erreur lors de l\'envoi du message' });
      }
    });

    // Marquer un message comme lu
    socket.on('markMessageAsRead', async (data) => {
      try {
        const { messageId, conversationId } = data;

        const message = await Message.findById(messageId);
        
        if (!message) {
          socket.emit('error', { message: 'Message non trouvé' });
          return;
        }

        // Vérifier que l'utilisateur est le destinataire
        if (message.receiver.toString() !== socket.userId) {
          socket.emit('error', { message: 'Non autorisé' });
          return;
        }

        message.status = 'read';
        message.readAt = new Date();
        await message.save();

        // Notifier l'expéditeur que le message a été lu
        io.to(`user_${message.sender}`).emit('messageRead', {
          messageId: message._id,
          conversationId,
          readAt: message.readAt,
          readBy: socket.userId
        });

        console.log(`Message ${messageId} marqué comme lu par ${socket.userId}`);
      } catch (error) {
        console.error('Erreur lors du marquage comme lu:', error);
        socket.emit('error', { message: 'Erreur serveur' });
      }
    });

    // Indicateur de frappe
    socket.on('typing', (data) => {
      const { conversationId, isTyping } = data;
      
      socket.to(`conversation_${conversationId}`).emit('userTyping', {
        userId: socket.userId,
        conversationId,
        isTyping,
        user: {
          firstName: socket.user.firstName,
          lastName: socket.user.lastName
        }
      });
    });

    // Réaction à un message
    socket.on('reactToMessage', async (data) => {
      try {
        const { messageId, emoji, conversationId } = data;

        const message = await Message.findById(messageId);
        
        if (!message) {
          socket.emit('error', { message: 'Message non trouvé' });
          return;
        }

        // Vérifier si l'utilisateur a déjà réagi
        const existingReaction = message.reactions.find(
          r => r.user.toString() === socket.userId
        );

        if (existingReaction) {
          if (existingReaction.emoji === emoji) {
            // Supprimer la réaction si c'est la même
            message.reactions = message.reactions.filter(
              r => r.user.toString() !== socket.userId
            );
          } else {
            // Changer la réaction
            existingReaction.emoji = emoji;
            existingReaction.createdAt = new Date();
          }
        } else {
          // Ajouter une nouvelle réaction
          message.reactions.push({
            user: socket.userId,
            emoji,
            createdAt: new Date()
          });
        }

        await message.save();

        // Émettre la réaction à tous les participants
        io.to(`conversation_${conversationId}`).emit('messageReaction', {
          messageId,
          reactions: message.reactions,
          conversationId
        });

        console.log(`Réaction ${emoji} ajoutée au message ${messageId} par ${socket.userId}`);
      } catch (error) {
        console.error('Erreur lors de la réaction:', error);
        socket.emit('error', { message: 'Erreur serveur' });
      }
    });

    // Obtenir la liste des utilisateurs en ligne
    socket.on('getOnlineUsers', () => {
      const onlineUsers = Array.from(connectedUsers.values()).map(conn => ({
        userId: conn.user._id,
        user: {
          firstName: conn.user.firstName,
          lastName: conn.user.lastName,
          avatar: conn.user.avatar
        },
        lastSeen: conn.lastSeen
      }));

      socket.emit('onlineUsers', onlineUsers);
    });

    // Gestion de la déconnexion
    socket.on('disconnect', (reason) => {
      console.log(`Utilisateur déconnecté: ${socket.user.firstName} ${socket.user.lastName} (${socket.userId}) - Raison: ${reason}`);
      
      // Supprimer de la map des connectés
      connectedUsers.delete(socket.userId);

      // Notifier les autres utilisateurs que l'utilisateur est hors ligne
      socket.broadcast.emit('userOffline', {
        userId: socket.userId,
        lastSeen: new Date()
      });

      // Quitter toutes les rooms
      socket.leaveAll();
    });

    // Gestion des erreurs
    socket.on('error', (error) => {
      console.error('Erreur Socket.io:', error);
    });
  });

  // Retourner les fonctions utilitaires
  return {
    getConnectedUsers: () => connectedUsers,
    emitToUser: (userId, event, data) => {
      io.to(`user_${userId}`).emit(event, data);
    },
    emitToConversation: (conversationId, event, data) => {
      io.to(`conversation_${conversationId}`).emit(event, data);
    }
  };
};

module.exports = {
  handleSocketConnection,
  authenticateSocket
};
