const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  text: String,
  options: [String],
  correct: Number,
  domain: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' }
});

const QuestionSetSchema = new mongoose.Schema({
  title: String,
  questions: [QuestionSchema],
  duration: { type: Number, default: 300 },
  createdAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
});

module.exports = mongoose.model('QuestionSet', QuestionSetSchema);