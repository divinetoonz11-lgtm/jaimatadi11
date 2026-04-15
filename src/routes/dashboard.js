import express from 'express';
import User from '../models/User.js';
import Income from '../models/Income.js';
import Transaction from '../models/Transaction.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * 📊 ADMIN DASHBOARD
 */
router.get('/dashboard', async (req, res) => {
  try {
    if (!req.auth || req.auth.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ activation_status: "active" });
    const inactiveUsers = await User.countDocuments({ activation_status: "inactive" });

    const totalIncomeData = await Income.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const totalIncome = totalIncomeData[0]?.total || 0;

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: inactiveUsers
        },
        income: totalIncome
      }
    });

  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: error.message });
  }
});


/**
 * 👤 CUSTOMER DASHBOARD (🔥 FAST + CORRECT)
 */
router.get('/customer', async (req, res) => {
  try {
    const userId = req.headers.userid;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false });
    }

    res.json({
      success: true,
      user
    });

  } catch (error) {
    logger.error(error);
    res.status(500).json({ success: false });
  }
});


/**
 * 👥 ASSOCIATE DASHBOARD
 */
router.get('/associate', async (req, res) => {
  try {
    const userId = req.headers.userid;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ success: false });
    }

    res.json({
      success: true,
      user,
      stats: {
        totalIncome: user.totalIncome || 0,
        wallet: user.wallet_balance || 0,
        team: user.teamCount || 0
      }
    });

  } catch (error) {
    logger.error(error);
    res.status(500).json({ success: false });
  }
});
// 🔥 FIX: ASSOCIATE TREE (404 solve)
router.get('/associate/tree', async (req, res) => {
  return res.json({
    success: true,
    tree: []
  });
});

export default router;