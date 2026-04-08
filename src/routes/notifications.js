import 'dotenv/config';
import express from 'express';
import { Notification, User } from '../utils/database.js';
import {
  sendLoginNotificationEmail,
  sendTransactionNotificationEmail,
  sendPropertyBookingEmail,
  sendSupportTicketEmail,
  sendIncomeNotificationEmail,
} from '../utils/emailService.js';
import logger from '../utils/logger.js';

const router = express.Router();

// POST /notifications/create
router.post('/create', async (req, res) => {
  const { title, message, type, targetType, targetValue } = req.body;

  // Validation
  if (!title || !message || !type || !targetType) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  if (!['General', 'Alert', 'Reward', 'Update'].includes(type)) {
    return res.status(400).json({ success: false, error: 'Invalid notification type' });
  }

  if (!['all', 'specific', 'role'].includes(targetType)) {
    return res.status(400).json({ success: false, error: 'Invalid target type' });
  }

  if ((targetType === 'specific' || targetType === 'role') && !targetValue) {
    return res.status(400).json({ success: false, error: 'Target value is required for specific/role target type' });
  }

  // Determine target users
  let targetUsers = [];
  if (targetType === 'all') {
    const allUsers = await User.find();
    targetUsers = allUsers.map(u => u.id);
  } else if (targetType === 'specific') {
    targetUsers = [targetValue];
  } else if (targetType === 'role') {
    const roleUsers = await User.find({ role: targetValue });
    targetUsers = roleUsers.map(u => u.id);
  }

  // Create notification
  const notification = new Notification({
    title,
    message,
    type,
    targetType,
    targetValue,
    targetUsers,
    isRead: targetUsers.reduce((acc, userId) => {
      acc[userId] = false;
      return acc;
    }, {}),
  });

  await notification.save();

  // Send emails to target users
  for (const userId of targetUsers) {
    const user = await User.findById(userId);
    if (user) {
      try {
        // Simple email notification
        const nodemailer = await import('nodemailer');
        const transporter = nodemailer.default.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT),
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        const mailOptions = {
          from: `Next Era Group <${process.env.SMTP_USER}>`,
          to: user.email,
          subject: `${type} Notification - ${title}`,
          html: `
            <h2>${title}</h2>
            <p>${message}</p>
            <p>Type: ${type}</p>
            <p>Date: ${new Date().toLocaleString()}</p>
          `,
        };

        await transporter.sendMail(mailOptions);
        logger.info(`Notification email sent to ${user.email}`);
      } catch (error) {
        logger.warn(`Could not send notification email to ${user.email}: ${error.message}`);
      }
    }
  }

  logger.info(`Notification created: ${notification.id}`);

  res.status(201).json({
    success: true,
    notificationId: notification.id,
  });
});

// GET /notifications/user/:id
router.get('/user/:id', async (req, res) => {
  const { id } = req.params;

  const notifications = await Notification.findByUserId(id);
  const result = notifications.map(n => ({
    id: n.id,
    title: n.title,
    message: n.message,
    type: n.type,
    date: n.date,
    isRead: n.isRead[id] || false,
  }));

  res.json(result);
});

// PUT /notifications/:id/read
router.put('/:id/read', async (req, res) => {
  const { id } = req.params;
  const { isRead, userId } = req.body;

  if (isRead === undefined || !userId) {
    return res.status(400).json({ success: false, error: 'isRead and userId are required' });
  }

  const notification = await Notification.findById(id);
  if (!notification) {
    throw new Error('Notification not found');
  }

  notification.isRead[userId] = isRead;
  await notification.save();

  logger.info(`Notification ${id} marked as read for user ${userId}`);

  res.json({ success: true });
});

// DELETE /notifications/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  const index = dataStore.notifications.findIndex(n => n.id === id);
  if (index === -1) {
    throw new Error('Notification not found');
  }

  dataStore.notifications.splice(index, 1);

  logger.info(`Notification ${id} deleted`);

  res.json({ success: true });
});

// GET /notifications/admin/history
router.get('/admin/history', async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const allNotifications = await Notification.findAll();
  const start = (pageNum - 1) * limitNum;
  const paginatedNotifications = allNotifications.slice(start, start + limitNum);

  const result = paginatedNotifications.map(n => ({
    id: n.id,
    title: n.title,
    type: n.type,
    targetType: n.targetType,
    targetValue: n.targetValue,
    date: n.date,
    status: 'sent',
  }));

  res.json(result);
});

// POST /notifications/login
router.post('/login', async (req, res) => {
  const { email, fullName, loginTime, ipAddress, device } = req.body;

  // Validation
  if (!email || !fullName || !loginTime || !ipAddress || !device) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  try {
    await sendLoginNotificationEmail(email, fullName, loginTime, ipAddress, device);
    logger.info(`Login notification sent to ${email}`);
    res.json({ success: true, message: 'Login notification sent successfully' });
  } catch (error) {
    logger.error(`Error sending login notification to ${email}:`, error.message);
    throw new Error(`Failed to send login notification: ${error.message}`);
  }
});

// POST /notifications/transaction
router.post('/transaction', async (req, res) => {
  const { email, fullName, transactionType, amount, transactionId, status, date } = req.body;

  // Validation
  if (!email || !fullName || !transactionType || !amount || !transactionId || !status || !date) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  try {
    await sendTransactionNotificationEmail(email, fullName, transactionType, amount, transactionId, status, date);
    logger.info(`Transaction notification sent to ${email}`);
    res.json({ success: true, message: 'Transaction notification sent successfully' });
  } catch (error) {
    logger.error(`Error sending transaction notification to ${email}:`, error.message);
    throw new Error(`Failed to send transaction notification: ${error.message}`);
  }
});

// POST /notifications/property-booking
router.post('/property-booking', async (req, res) => {
  const { email, fullName, propertyName, bookingDate, bookingId, status } = req.body;

  // Validation
  if (!email || !fullName || !propertyName || !bookingDate || !bookingId || !status) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  try {
    await sendPropertyBookingEmail(email, fullName, propertyName, bookingDate, bookingId, status);
    logger.info(`Property booking notification sent to ${email}`);
    res.json({ success: true, message: 'Property booking notification sent successfully' });
  } catch (error) {
    logger.error(`Error sending property booking notification to ${email}:`, error.message);
    throw new Error(`Failed to send property booking notification: ${error.message}`);
  }
});

// POST /notifications/support-ticket
router.post('/support-ticket', async (req, res) => {
  const { email, fullName, ticketId, subject, priority, status } = req.body;

  // Validation
  if (!email || !fullName || !ticketId || !subject || !priority || !status) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  try {
    await sendSupportTicketEmail(email, fullName, ticketId, subject, priority, status);
    logger.info(`Support ticket notification sent to ${email}`);
    res.json({ success: true, message: 'Support ticket notification sent successfully' });
  } catch (error) {
    logger.error(`Error sending support ticket notification to ${email}:`, error.message);
    throw new Error(`Failed to send support ticket notification: ${error.message}`);
  }
});

// POST /notifications/income
router.post('/income', async (req, res) => {
  const { email, fullName, incomeAmount, incomeType, date, totalIncome } = req.body;

  // Validation
  if (!email || !fullName || !incomeAmount || !incomeType || !date || !totalIncome) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  try {
    await sendIncomeNotificationEmail(email, fullName, incomeAmount, incomeType, date, totalIncome);
    logger.info(`Income notification sent to ${email}`);
    res.json({ success: true, message: 'Income notification sent successfully' });
  } catch (error) {
    logger.error(`Error sending income notification to ${email}:`, error.message);
    throw new Error(`Failed to send income notification: ${error.message}`);
  }
});

import { dataStore } from '../utils/database.js';

export default router;