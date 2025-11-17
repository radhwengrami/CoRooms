import { create } from 'zustand';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const useSocketStore = create((set, get) => ({
  socket: null,
  isConnected: false,
  onlineUsers: [],
  conversations: [],
  activeConversation: null,
  messages: {},
  unreadCounts: {},
  typingUsers: {},

  // Initialize socket connection
  connect: (token) => {
    const { socket } = get();
    
    // Disconnect existing socket if any
    if (socket) {
      socket.disconnect();
    }

    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('Socket connected');
      set({ socket: newSocket, isConnected: true });
      
      // Join user conversations
      newSocket.emit('joinConversations');
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
      set({ isConnected: false });
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      set({ isConnected: false });
    });

    // Handle new messages
    newSocket.on('newMessage', (data) => {
      const { message, conversationId } = data;
      const { messages, activeConversation } = get();
      
      // Add message to conversation
      const conversationMessages = messages[conversationId] || [];
      set({
        messages: {
          ...messages,
          [conversationId]: [...conversationMessages, message]
        }
      });

      // Show notification if not in active conversation
      if (activeConversation !== conversationId) {
        toast.success(`Nouveau message de ${message.sender.firstName}`);
        
        // Update unread count
        const { unreadCounts } = get();
        set({
          unreadCounts: {
            ...unreadCounts,
            [conversationId]: (unreadCounts[conversationId] || 0) + 1
          }
        });
      }
    });

    // Handle message notifications
    newSocket.on('newMessageNotification', (data) => {
      const { message, conversation } = data;
      toast.success(`Nouveau message de ${message.sender.firstName}`);
    });

    // Handle message read status
    newSocket.on('messageRead', (data) => {
      const { messageId, conversationId, readAt } = data;
      const { messages } = get();
      
      if (messages[conversationId]) {
        const updatedMessages = messages[conversationId].map(msg =>
          msg._id === messageId ? { ...msg, status: 'read', readAt } : msg
        );
        
        set({
          messages: {
            ...messages,
            [conversationId]: updatedMessages
          }
        });
      }
    });

    // Handle message deletion
    newSocket.on('messageDeleted', (data) => {
      const { messageId } = data;
      const { messages, activeConversation } = get();
      
      if (messages[activeConversation]) {
        const updatedMessages = messages[activeConversation].map(msg =>
          msg._id === messageId 
            ? { ...msg, isDeleted: true, content: { text: 'Ce message a été supprimé' } }
            : msg
        );
        
        set({
          messages: {
            ...messages,
            [activeConversation]: updatedMessages
          }
        });
      }
    });

    // Handle typing indicators
    newSocket.on('userTyping', (data) => {
      const { userId, conversationId, isTyping, user } = data;
      const { typingUsers } = get();
      
      if (isTyping) {
        set({
          typingUsers: {
            ...typingUsers,
            [conversationId]: {
              ...typingUsers[conversationId],
              [userId]: user
            }
          }
        });
      } else {
        const conversationTyping = { ...typingUsers[conversationId] };
        delete conversationTyping[userId];
        
        set({
          typingUsers: {
            ...typingUsers,
            [conversationId]: conversationTyping
          }
        });
      }
    });

    // Handle user online/offline status
    newSocket.on('userOnline', (data) => {
      const { userId, user } = data;
      const { onlineUsers } = get();
      
      set({
        onlineUsers: [...onlineUsers.filter(u => u.userId !== userId), { userId, user }]
      });
    });

    newSocket.on('userOffline', (data) => {
      const { userId } = data;
      const { onlineUsers } = get();
      
      set({
        onlineUsers: onlineUsers.filter(u => u.userId !== userId)
      });
    });

    // Handle online users list
    newSocket.on('onlineUsers', (users) => {
      set({ onlineUsers: users });
    });

    // Handle conversation events
    newSocket.on('userJoinedConversation', (data) => {
      console.log('User joined conversation:', data);
    });

    newSocket.on('userLeftConversation', (data) => {
      console.log('User left conversation:', data);
    });

    // Handle message reactions
    newSocket.on('messageReaction', (data) => {
      const { messageId, reactions, conversationId } = data;
      const { messages } = get();
      
      if (messages[conversationId]) {
        const updatedMessages = messages[conversationId].map(msg =>
          msg._id === messageId ? { ...msg, reactions } : msg
        );
        
        set({
          messages: {
            ...messages,
            [conversationId]: updatedMessages
          }
        });
      }
    });

    // Handle errors
    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
      toast.error(error.message || 'Erreur de connexion');
    });

    set({ socket: newSocket });
  },

  // Disconnect socket
  disconnect: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ 
        socket: null, 
        isConnected: false,
        onlineUsers: [],
        typingUsers: {}
      });
    }
  },

  // Join a conversation
  joinConversation: (conversationId) => {
    const { socket } = get();
    if (socket && conversationId) {
      socket.emit('joinConversation', conversationId);
      set({ activeConversation: conversationId });
      
      // Clear unread count for this conversation
      const { unreadCounts } = get();
      set({
        unreadCounts: {
          ...unreadCounts,
          [conversationId]: 0
        }
      });
    }
  },

  // Leave a conversation
  leaveConversation: (conversationId) => {
    const { socket } = get();
    if (socket && conversationId) {
      socket.emit('leaveConversation', conversationId);
      set({ activeConversation: null });
    }
  },

  // Send a message
  sendMessage: (conversationId, content, type = 'text', replyTo = null) => {
    const { socket } = get();
    if (socket) {
      socket.emit('sendMessage', {
        conversationId,
        content,
        type,
        replyTo
      });
    }
  },

  // Mark message as read
  markMessageAsRead: (messageId, conversationId) => {
    const { socket } = get();
    if (socket) {
      socket.emit('markMessageAsRead', { messageId, conversationId });
    }
  },

  // Send typing indicator
  sendTypingIndicator: (conversationId, isTyping) => {
    const { socket } = get();
    if (socket) {
      socket.emit('typing', { conversationId, isTyping });
    }
  },

  // React to a message
  reactToMessage: (messageId, emoji, conversationId) => {
    const { socket } = get();
    if (socket) {
      socket.emit('reactToMessage', { messageId, emoji, conversationId });
    }
  },

  // Get online users
  getOnlineUsers: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('getOnlineUsers');
    }
  },

  // Set messages for a conversation
  setMessages: (conversationId, messages) => {
    const { messages: currentMessages } = get();
    set({
      messages: {
        ...currentMessages,
        [conversationId]: messages
      }
    });
  },

  // Add a message to a conversation
  addMessage: (conversationId, message) => {
    const { messages } = get();
    const conversationMessages = messages[conversationId] || [];
    
    set({
      messages: {
        ...messages,
        [conversationId]: [...conversationMessages, message]
      }
    });
  },

  // Update a message
  updateMessage: (conversationId, messageId, updates) => {
    const { messages } = get();
    
    if (messages[conversationId]) {
      const updatedMessages = messages[conversationId].map(msg =>
        msg._id === messageId ? { ...msg, ...updates } : msg
      );
      
      set({
        messages: {
          ...messages,
          [conversationId]: updatedMessages
        }
      });
    }
  },

  // Set conversations
  setConversations: (conversations) => {
    set({ conversations });
  },

  // Check if user is online
  isUserOnline: (userId) => {
    const { onlineUsers } = get();
    return onlineUsers.some(user => user.userId === userId);
  },

  // Get typing users for a conversation
  getTypingUsers: (conversationId) => {
    const { typingUsers } = get();
    return Object.values(typingUsers[conversationId] || {});
  },

  // Get unread count for a conversation
  getUnreadCount: (conversationId) => {
    const { unreadCounts } = get();
    return unreadCounts[conversationId] || 0;
  },

  // Get total unread count
  getTotalUnreadCount: () => {
    const { unreadCounts } = get();
    return Object.values(unreadCounts).reduce((total, count) => total + count, 0);
  }
}));

export default useSocketStore;
