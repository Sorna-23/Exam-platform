import React from 'react';

const LessonContent = ({ lesson, onComplete, isCompleted }) => {
  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
      <h2 className="text-2xl font-bold text-white mb-4">{lesson.title}</h2>
      <div className="prose prose-invert max-w-none">
        <p className="text-white/80 leading-relaxed whitespace-pre-wrap">{lesson.content}</p>
      </div>
      
      {!isCompleted && (
        <button
          onClick={onComplete}
          className="mt-6 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl text-white font-semibold"
        >
          <i className="fas fa-check-circle mr-2"></i>Mark as Complete & Take Quiz
        </button>
      )}
      
      {isCompleted && (
        <div className="mt-6 p-4 bg-green-500/20 rounded-xl border border-green-500">
          <i className="fas fa-check-circle text-green-400 mr-2"></i>
          <span className="text-green-400">Lesson completed! Quiz passed.</span>
        </div>
      )}
    </div>
  );
};

export default LessonContent;