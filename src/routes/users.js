import express from 'express';
import User from '../models/User.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * 🔥 HELPER: COUNT TEAM
 */
const countTeam = async (node) => {
  if (!node) return 0;

  return (
    1 +
    (await countTeam(node.left)) +
    (await countTeam(node.right))
  );
};

/**
 * 🔥 HELPER: CALCULATE PV (BUSINESS)
 */
const calculatePV = async (node) => {
  if (!node) return 0;

  return (
    (node.package || 0) +
    (await calculatePV(node.left)) +
    (await calculatePV(node.right))
  );
};

/**
 * 🌳 FULL RECURSIVE BINARY TREE (UPGRADED 🔥)
 */
router.get('/network/:id', async (req, res) => {
  try {
    const rootUser = await User.findById(req.params.id);

    if (!rootUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 🔥 BUILD TREE FIRST
    const buildTree = async (user) => {
      if (!user) return null;

      const leftUser = user.leftChild
        ? await User.findOne({ referralId: user.leftChild })
        : null;

      const rightUser = user.rightChild
        ? await User.findOne({ referralId: user.rightChild })
        : null;

      const left = await buildTree(leftUser);
      const right = await buildTree(rightUser);

      return {
        id: user._id,
        name: user.name,
        sponsorId: user.sponsorId || null,

        isActive: user.activation_status === "active",

        package: user.packageAmount || 0,

        // 🔥 TOTAL SELF PV
        selfPV: user.packageAmount || 0,

        left,
        right,
      };
    };

    const tree = await buildTree(rootUser);

    /**
     * 🔥 ADD BUSINESS DATA (SECOND PASS)
     */
    const enrichTree = async (node) => {
      if (!node) return null;

      node.leftCount = await countTeam(node.left);
      node.rightCount = await countTeam(node.right);

      node.leftPV = await calculatePV(node.left);
      node.rightPV = await calculatePV(node.right);

      if (node.left) await enrichTree(node.left);
      if (node.right) await enrichTree(node.right);

      return node;
    };

    const finalTree = await enrichTree(tree);

    res.json(finalTree);

  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * 🔍 TREE DEBUG
 */
router.get('/tree', async (req, res) => {
  try {
    const users = await User.find({}, {
      name: 1,
      referralId: 1,
      parentId: 1,
      sponsorId: 1,
      leftChild: 1,
      rightChild: 1
    });

    res.json({
      success: true,
      count: users.length,
      data: users
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * 👥 DIRECT TEAM
 */
router.get('/team/:referralId', async (req, res) => {
  try {
    const users = await User.find({ sponsorId: req.params.referralId });

    res.json({
      success: true,
      count: users.length,
      data: users
    });

  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * 👤 USER PROFILE (LAST)
 */
router.get('/:referralId', async (req, res) => {
  try {
    if (!req.auth) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const user = await User.findOne({ referralId: req.params.referralId });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    logger.error(error);
    res.status(500).json({ error: error.message });
  }
});

export default router;