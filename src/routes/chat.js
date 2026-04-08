import 'dotenv/config';
import express from 'express';
import { ChatMessage, dataStore } from '../utils/database.js';
import logger from '../utils/logger.js';

const router = express.Router();

// Pre-defined responses for common questions
const commonResponses = {
  'hello': 'Hello! Welcome to Next Era Group. How can I help you today?',
  'hi': 'Hi there! How can I assist you?',
  'help': 'I can help you with information about our services, account management, rewards, and more. What would you like to know?',
  'account': 'For account-related queries, please visit your dashboard or contact our support team.',
  'reward': 'You can view your rewards in the Rewards section of your dashboard.',
  'payment': 'For payment-related issues, please contact our support team or visit the Payments section.',
  'contact': 'You can reach our support team at support@nexteraglobal.co.in or through the support ticket system.',
  'thanks': 'You\'re welcome! Is there anything else I can help you with?',
  'thank you': 'You\'re welcome! Is there anything else I can help you with?',
};

// Function to find matching response
const findResponse = (message) => {
  const lowerMessage = message.toLowerCase().trim();
  
  for (const [key, response] of Object.entries(commonResponses)) {
    if (lowerMessage.includes(key)) {
      return response;
    }
  }
  
  return null;
};

// POST /chat/message
router.post('/message', async (req, res) => {
  const { userId, message } = req.body;

  // Validation
  if (!userId || !message) {
    return res.status(400).json({ success: false, error: 'userId and message are required' });
  }

  // Try to find a pre-defined response
  let response = findResponse(message);
  let ticketId = null;

  if (!response) {
    // Create a support ticket for complex queries
    ticketId = `ticket-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    response = `Thank you for your message. We couldn't find an immediate answer, so we've created a support ticket (${ticketId}) for you. Our team will get back to you shortly.`;
  }

  // Save user message
  const userMessage = new ChatMessage({
    userId,
    message,
    response: null,
    isUser: true,
  });
  await userMessage.save();

  // Save bot response
  const botMessage = new ChatMessage({
    userId,
    message: response,
    response: null,
    ticketId,
    isUser: false,
  });
  await botMessage.save();

  logger.info(`Chat message from user ${userId}: ${message}`);

  res.json({
    success: true,
    response,
    ticketId,
  });
});

// GET /chat/history/:id
router.get('/history/:id', async (req, res) => {
  const { id } = req.params;

  const messages = await ChatMessage.findByUserId(id);
  const result = messages.map(m => ({
    id: m.id,
    message: m.message,
    response: m.response,
    timestamp: m.timestamp,
    isUser: m.isUser,
  }));

  res.json(result);
});

// GET /chat/logs (admin only)
router.get('/logs', async (req, res) => {
  const { search, userId, page = 1, limit = 10 } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  let allMessages = await ChatMessage.findAll();

  // Filter by userId if provided
  if (userId) {
    allMessages = allMessages.filter(m => m.userId === userId);
  }

  // Filter by search term if provided
  if (search) {
    const searchLower = search.toLowerCase();
    allMessages = allMessages.filter(m => 
      m.message.toLowerCase().includes(searchLower)
    );
  }

  // Pagination
  const start = (pageNum - 1) * limitNum;
  const paginatedMessages = allMessages.slice(start, start + limitNum);

  const result = paginatedMessages.map(m => ({
    id: m.id,
    userId: m.userId,
    message: m.message,
    response: m.response,
    timestamp: m.timestamp,
    isUser: m.isUser,
  }));

  res.json(result);
});

export default router;