const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Result = require('../models/Result');

// Get user's results
router.get('/my-results', auth, async (req, res) => {
  try {
    const results = await Result.find({ userId: req.user.id })
      .sort({ submittedAt: -1 });
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching results' });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const leaderboard = await Result.aggregate([
      { $sort: { percentage: -1 } },
      { $group: {
        _id: "$userId",
        userName: { $first: "$userName" },
        bestScore: { $first: "$percentage" },
        totalExams: { $sum: 1 }
      }},
      { $sort: { bestScore: -1 } },
      { $limit: 50 }
    ]);
    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching leaderboard' });
  }
});

module.exports = router;