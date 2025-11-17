const express = require('express');
const router = express.Router();

const {
  getOrCreateConversation,
  getConversations,
  getMessages,
  sendMessage,
  markMessageAsRead,
  deleteMessage,
  archiveConversation
} = require('../controllers/messageController');

const { authenticate } = require('../middleware/auth');
const { uploadMessageFiles, handleUploadError } = require('../middleware/upload');
const {
  validateMessage,
  validateObjectId
} = require('../middleware/validation');

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// Routes pour les conversations
router.post('/conversations', getOrCreateConversation);
router.get('/conversations', getConversations);
router.get('/conversations/:conversationId/messages', validateObjectId, getMessages);
router.post('/conversations/:conversationId/messages', 
  validateObjectId, 
  uploadMessageFiles, 
  handleUploadError, 
  validateMessage, 
  sendMessage
);
router.put('/conversations/:conversationId/archive', validateObjectId, archiveConversation);

// Routes pour les messages individuels
router.put('/:messageId/read', validateObjectId, markMessageAsRead);
router.delete('/:messageId', validateObjectId, deleteMessage);

module.exports = router;
