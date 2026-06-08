const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: String,
  questionSetId: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionSet' },
  score: Number,
  total: Number,
  percentage: Number,
  violations: Number,
  tabSwitches: Number,
  timeSpent: Number,
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Result', ResultSchema);