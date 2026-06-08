// components/ExamAnalytics.js
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const ExamAnalytics = ({ questions, answers, timeSpent, warnings, onClose }) => {
  const [analytics, setAnalytics] = useState(null);
  
  useEffect(() => {
    if (questions && answers) {
      calculateAnalytics();
    }
  }, [questions, answers]);
  
  const calculateAnalytics = () => {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;
    const topicPerformance = {};
    
    questions.forEach((q, idx) => {
      const answer = answers[idx];
      const isAnswered = answer !== undefined && answer !== null;
      const isCorrect = isAnswered && answer === q.correct;
      
      if (isCorrect) correct++;
      else if (isAnswered) incorrect++;
      else unattempted++;
      
      // Topic-wise performance
      const topic = q.topic || 'General';
      if (!topicPerformance[topic]) {
        topicPerformance[topic] = { total: 0, correct: 0 };
      }
      topicPerformance[topic].total++;
      if (isCorrect) topicPerformance[topic].correct++;
    });
    
    const percentage = (correct / questions.length) * 100;
    
    setAnalytics({
      correct,
      incorrect,
      unattempted,
      total: questions.length,
      percentage,
      timeSpent,
      warnings,
      topicPerformance
    });
  };
  
  if (!analytics) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <div className="rounded-2xl max-w-4xl w-full max-h-[85vh] overflow-y-auto p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            <i className="fas fa-chart-line text-purple-500 mr-2"></i>
            Real-time Exam Analytics
          </h2>
          <button onClick={onClose} className="text-2xl" style={{ color: 'var(--text-tertiary)' }}>&times;</button>
        </div>
        
        {/* Score Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
            <div className="text-3xl font-bold text-green-500">{analytics.correct}</div>
            <div className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Correct</div>
          </div>
          <div className="p-4 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
            <div className="text-3xl font-bold text-red-500">{analytics.incorrect}</div>
            <div className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Incorrect</div>
          </div>
          <div className="p-4 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
            <div className="text-3xl font-bold text-yellow-500">{analytics.unattempted}</div>
            <div className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Unattempted</div>
          </div>
          <div className="p-4 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
            <div className="text-3xl font-bold" style={{ color: 'var(--gradient-start)' }}>{analytics.percentage.toFixed(1)}%</div>
            <div className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Score</div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span style={{ color: 'var(--text-secondary)' }}>Overall Performance</span>
            <span className="text-purple-400">{analytics.percentage.toFixed(1)}%</span>
          </div>
          <div className="h-3 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
            <div 
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all"
              style={{ width: `${analytics.percentage}%` }}
            ></div>
          </div>
        </div>
        
        {/* Topic Performance */}
        <div className="mb-6">
          <h3 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
            <i className="fas fa-tags mr-2 text-purple-500"></i>
            Topic-wise Performance
          </h3>
          <div className="space-y-3">
            {Object.entries(analytics.topicPerformance).map(([topic, data]) => (
              <div key={topic}>
                <div className="flex justify-between text-sm mb-1">
                  <span style={{ color: 'var(--text-secondary)' }}>{topic}</span>
                  <span className="text-purple-400">{((data.correct / data.total) * 100).toFixed(0)}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                  <div 
                    className="h-full bg-purple-500 rounded-full transition-all"
                    style={{ width: `${(data.correct / data.total) * 100}%` }}
                  ></div>
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                  {data.correct} / {data.total} correct
                </p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Time Analysis */}
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
            <h4 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              <i className="fas fa-clock mr-2 text-cyan-400"></i>
              Time Analysis
            </h4>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Total Time: {Math.floor(analytics.timeSpent / 60)}m {analytics.timeSpent % 60}s
            </p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Avg per question: {(analytics.timeSpent / analytics.total).toFixed(1)}s
            </p>
          </div>
          <div className="p-4 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
            <h4 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              <i className="fas fa-shield-alt mr-2 text-yellow-400"></i>
              Proctoring Summary
            </h4>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Warnings: {analytics.warnings}
            </p>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Status: {analytics.warnings >= 3 ? '⚠️ High Risk' : analytics.warnings > 0 ? '📝 Monitored' : '✅ Clean'}
            </p>
          </div>
        </div>
        
        {/* Question-wise Analysis */}
        <div>
          <h3 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
            <i className="fas fa-list-ol mr-2 text-purple-500"></i>
            Question-wise Breakdown
          </h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {questions.map((q, idx) => {
              const answered = answers[idx] !== undefined && answers[idx] !== null;
              const correct = answered && answers[idx] === q.correct;
              const isAIGenerated = q.isAIGenerated;
              
              return (
                <div 
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg"
                  style={{ background: 'var(--bg-tertiary)' }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono" style={{ color: 'var(--text-tertiary)' }}>Q{idx + 1}</span>
                    {!answered ? (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400">Unattempted</span>
                    ) : correct ? (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                        <i className="fas fa-check mr-1"></i>Correct
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400">
                        <i className="fas fa-times mr-1"></i>Incorrect
                      </span>
                    )}
                    {isAIGenerated && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400">
                        <i className="fas fa-robot mr-1"></i>AI Generated
                      </span>
                    )}
                  </div>
                  <div className="text-xs truncate max-w-md" style={{ color: 'var(--text-secondary)' }}>
                    {q.text.substring(0, 60)}...
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="w-full mt-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold transition hover:scale-105"
        >
          Close Analytics
        </button>
      </div>
    </motion.div>
  );
};

export default ExamAnalytics;