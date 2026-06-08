const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Exam = require('../models/Exam');
const QuestionSet = require('../models/QuestionSet');
const Result = require('../models/Result');

// Generate AI random questions
router.get('/generate-questions', auth, async (req, res) => {
  try {
    // AI-powered question generation with domains
    const domains = ['JavaScript', 'Python', 'Data Structures', 'Algorithms', 'Web Dev', 'AI Basics'];
    const questions = [];
    
    for (let i = 1; i <= 10; i++) {
      const domain = domains[Math.floor(Math.random() * domains.length)];
      const correctIdx = Math.floor(Math.random() * 4);
      questions.push({
        text: `${domain} Question ${i}: What is a key concept in ${domain}?`,
        options: [
          correctIdx === 0 ? "✓ Correct approach" : "✗ Common misconception",
          correctIdx === 1 ? "✓ Accurate definition" : "✗ Incorrect statement",
          correctIdx === 2 ? "✓ Best practice" : "✗ Outdated method",
          correctIdx === 3 ? "✓ Fundamental principle" : "✗ Edge case scenario"
        ],
        correct: correctIdx,
        domain: domain,
        difficulty: ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)]
      });
    }
    
    res.json({ questions, duration: 300 });
  } catch (err) {
    res.status(500).json({ message: 'Error generating questions' });
  }
});

// Start exam session
router.post('/start', auth, async (req, res) => {
  const { questions, duration } = req.body;
  
  try {
    // Save questions as a temporary question set
    const questionSet = new QuestionSet({
      title: `AI Generated - ${new Date().toISOString()}`,
      questions: questions,
      duration: duration,
      isActive: true
    });
    await questionSet.save();
    
    // Create exam session
    const exam = new Exam({
      userId: req.user.id,
      questionSetId: questionSet._id,
      startTime: new Date(),
      answers: new Array(questions.length).fill(undefined)
    });
    await exam.save();
    
    res.json({ examId: exam._id, questionSetId: questionSet._id, questions, duration });
  } catch (err) {
    res.status(500).json({ message: 'Error starting exam' });
  }
});

// Submit exam
router.post('/submit/:examId', auth, async (req, res) => {
  const { answers, violations, tabSwitches } = req.body;
  
  try {
    const exam = await Exam.findById(req.params.examId);
    if (!exam) return res.status(404).json({ message: 'Exam not found' });
    
    const questionSet = await QuestionSet.findById(exam.questionSetId);
    if (!questionSet) return res.status(404).json({ message: 'Questions not found' });
    
    // Calculate score
    let score = 0;
    answers.forEach((answer, idx) => {
      if (answer === questionSet.questions[idx].correct) score++;
    });
    
    const percentage = (score / questionSet.questions.length) * 100;
    const user = await User.findById(exam.userId);
    
    const result = new Result({
      userId: exam.userId,
      userName: user.name,
      questionSetId: exam.questionSetId,
      score: score,
      total: questionSet.questions.length,
      percentage: percentage,
      violations: violations || 0,
      tabSwitches: tabSwitches || 0,
      timeSpent: (Date.now() - exam.startTime) / 1000
    });
    await result.save();
    
    exam.isCompleted = true;
    exam.status = 'submitted';
    exam.endTime = new Date();
    await exam.save();
    
    res.json({ score, total: questionSet.questions.length, percentage });
  } catch (err) {
    res.status(500).json({ message: 'Error submitting exam' });
  }
});

module.exports = router;