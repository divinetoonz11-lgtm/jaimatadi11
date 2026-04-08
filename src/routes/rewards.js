import 'dotenv/config';
import express from 'express';
import { Reward, User } from '../utils/database.js';
import logger from '../utils/logger.js';

const router = express.Router();

// POST /rewards/create
router.post('/create', async (req, res) => {
  const { title, description, type, targetType, targetValue, rewardDate, amount } = req.body;

  // Validation
  if (!title || !description || !type || !targetType || !rewardDate || !amount) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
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

  // Create reward
  const reward = new Reward({
    title,
    description,
    type,
    targetType,
    targetValue,
    targetUsers,
    rewardDate,
    amount,
    isClaimed: targetUsers.reduce((acc, userId) => {
      acc[userId] = false;
      return acc;
    }, {}),
  });

  await reward.save();

  // Send emails to target users
  for (const userId of targetUsers) {
    const user = await User.findById(userId);
    if (user) {
      try {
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
          subject: `Reward Notification - ${title}`,
          html: `
            <h2>🎉 You've Earned a Reward!</h2>
            <h3>${title}</h3>
            <p>${description}</p>
            <p><strong>Amount: ${amount}</strong></p>
            <p>Reward Date: ${rewardDate}</p>
            <p>Type: ${type}</p>
          `,
        };

        await transporter.sendMail(mailOptions);
        logger.info(`Reward email sent to ${user.email}`);
      } catch (error) {
        logger.warn(`Could not send reward email to ${user.email}: ${error.message}`);
      }
    }
  }

  logger.info(`Reward created: ${reward.id}`);

  res.status(201).json({
    success: true,
    rewardId: reward.id,
  });
});

// GET /rewards/user/:id
router.get('/user/:id', async (req, res) => {
  const { id } = req.params;

  const rewards = await Reward.findByUserId(id);
  const result = rewards.map(r => ({
    id: r.id,
    title: r.title,
    description: r.description,
    type: r.type,
    date: r.date,
    isClaimed: r.isClaimed[id] || false,
  }));

  res.json(result);
});

// GET /rewards/unseen/:id
router.get('/unseen/:id', async (req, res) => {
  const { id } = req.params;

  const rewards = await Reward.findByUserId(id);
  const unseenRewards = rewards.filter(r => !r.isClaimed[id]);
  const result = unseenRewards.map(r => ({
    id: r.id,
    title: r.title,
    description: r.description,
    type: r.type,
    date: r.date,
    isClaimed: false,
  }));

  res.json(result);
});

// PUT /rewards/:id/claim
router.put('/:id/claim', async (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ success: false, error: 'userId is required' });
  }

  const reward = await Reward.findById(id);
  if (!reward) {
    throw new Error('Reward not found');
  }

  reward.isClaimed[userId] = true;
  await reward.save();

  logger.info(`Reward ${id} claimed by user ${userId}`);

  res.json({ success: true });
});

// GET /rewards/admin/history
router.get('/admin/history', async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);

  const allRewards = await Reward.findAll();
  const start = (pageNum - 1) * limitNum;
  const paginatedRewards = allRewards.slice(start, start + limitNum);

  const result = paginatedRewards.map(r => ({
    id: r.id,
    title: r.title,
    type: r.type,
    targetType: r.targetType,
    targetValue: r.targetValue,
    amount: r.amount,
    rewardDate: r.rewardDate,
    date: r.date,
  }));

  res.json(result);
});

export default router;