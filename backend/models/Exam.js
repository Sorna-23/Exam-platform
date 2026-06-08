const mongoose = require('mongoose');

const ExamSessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  questionSetId: { type: mongoose.Schema.Types.ObjectId, ref: 'QuestionSet', required: true },
  startTime: { type: Date, default: Date.now },
  endTime: Date,
  answers: [Number],
  violations: { type: Number, default: 0 },
  tabSwitches: { type: Number, default: 0 },
  isCompleted: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'submitted', 'expired'], default: 'active' }
});

module.exports = mongoose.model('Exam', ExamSessionSchema);