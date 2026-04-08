import 'dotenv/config';
import express from 'express';
import { User, dataStore } from '../utils/database.js';
import logger from '../utils/logger.js';

const router = express.Router();

// GET /stats/users
router.get('/users', async (req, res) => {
  const allUsers = await User.find();
  res.json({
    totalUsers: allUsers.length,
  });
});

// GET /stats/payouts
router.get('/payouts', async (req, res) => {
  // Calculate total payouts from rewards
  const allRewards = dataStore.rewards || [];
  const totalPayouts = allRewards.reduce((sum, reward) => sum + (parseFloat(reward.amount) || 0), 0);
  
  res.json({
    totalPayouts: totalPayouts.toFixed(2),
  });
});

// GET /stats/active
router.get('/active', async (req, res) => {
  // Count verified users as active members
  const allUsers = await User.find();
  const activeMembers = allUsers.filter(u => u.isVerified).length;
  
  res.json({
    activeMembers,
  });
});

// GET /stats/countries
router.get('/countries', async (req, res) => {
  const allUsers = await User.find();
  const countries = new Set(allUsers.map(u => u.country).filter(c => c));
  
  res.json({
    countries: countries.size,
  });
});

export default router;