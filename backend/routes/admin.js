const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Result = require('../models/Result');
const Exam = require('../models/Exam');

// Admin middleware
const isAdmin = async (req, res, next) => {
  const user = await User.findById(req.user.id);
  if (user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// Dashboard stats
router.get('/stats', [auth, isAdmin], async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalExams = await Result.countDocuments();
    const results = await Result.find();
    const avgScore = results.length 
      ? results.reduce((a, b) => a + b.percentage, 0) / results.length 
      : 0;
    const totalViolations = results.reduce((a, b) => a + (b.violations || 0), 0);
    
    const recentResults = await Result.find()
      .sort({ submittedAt: -1 })
      .limit(20);
    
    res.json({
      totalStudents,
      totalExams,
      avgScore: avgScore.toFixed(1),
      totalViolations,
      recentResults
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

// Get all users
router.get('/users', [auth, isAdmin], async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users' });
  }
});

module.exports = router;