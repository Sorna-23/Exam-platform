import React, { useState } from 'react';

const QuizComponent = ({ quiz, onComplete, onCancel }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const handleAnswer = (optionIndex) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    let score = 0;
    quiz.forEach((q, idx) => {
      if (answers[idx] === q.correct) score++;
    });
    const passed = score >= (quiz.length * 0.6);
    onComplete(score, quiz.length, passed);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 text-center">
        <i className="fas fa-spinner fa-spin text-4xl text-purple-400 mb-4"></i>
        <p className="text-white">Evaluating your answers...</p>
      </div>
    );
  }

  const q = quiz[currentQuestion];

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
      <h3 className="text-xl font-bold text-white mb-4">Quiz: Test Your Knowledge</h3>
      
      <div className="mb-6">
        <p className="text-white/70 mb-2">Question {currentQuestion + 1}/{quiz.length}</p>
        <p className="text-white text-lg">{q.question}</p>
      </div>
      
      <div className="space-y-3">
        {q.options.map((opt, idx) => (
          <div
            key={idx}
            onClick={() => handleAnswer(idx)}
            className={`p-3 rounded-xl cursor-pointer transition ${answers[currentQuestion] === idx ? 'bg-purple-500 text-white' : 'bg-white/10 text-white/80 hover:bg-white/20'}`}
          >
            {opt}
          </div>
        ))}
      </div>
      
      <div className="flex justify-between mt-6">
        <button
          onClick={onCancel}
          className="px-4 py-2 bg-red-500/20 rounded-xl text-white"
        >
          Cancel
        </button>
        
        {currentQuestion < quiz.length - 1 ? (
          <button
            onClick={() => setCurrentQuestion(prev => prev + 1)}
            className="px-4 py-2 bg-purple-500 rounded-xl text-white"
            disabled={answers[currentQuestion] === undefined}
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-green-500 rounded-xl text-white"
            disabled={answers.some(a => a === undefined)}
          >
            Submit Quiz
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizComponent;