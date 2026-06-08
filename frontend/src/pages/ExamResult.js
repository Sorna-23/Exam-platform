import React, { useState, useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';

const ExamResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  
  // Get result from navigation state
  const result = location.state?.result;
  const passed = location.state?.passed;

  useEffect(() => {
    console.log('ExamResult page loaded:', { result, passed, user });
    
    if (!result) {
      const savedResult = localStorage.getItem('last_exam_result');
      if (savedResult) {
        try {
          const parsed = JSON.parse(savedResult);
          if (parsed.result) {
            navigate('/exam-result', { 
              state: { result: parsed.result, passed: parsed.passed }, 
              replace: true 
            });
            return;
          }
        } catch (e) {
          console.error('Error parsing saved result:', e);
        }
      }
      navigate('/courses');
      return;
    }
    
    localStorage.setItem('last_exam_result', JSON.stringify({ result, passed }));
    
    if (passed && user) {
      // Mark all modules as completed
      const allModules = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
      localStorage.setItem(`course_${result.courseId}_completed_modules_${user.id}`, JSON.stringify(allModules));
      
      // Mark all topics as completed
      const allTopics = {};
      for (let m = 0; m < 10; m++) {
        for (let t = 0; t < 3; t++) {
          allTopics[`${m}_${t}`] = true;
        }
      }
      localStorage.setItem(`course_${result.courseId}_completed_topics_${user.id}`, JSON.stringify(allTopics));
      
      // Set progress to 100%
      localStorage.setItem(`course_${result.courseId}_progress_${user.id}`, '4');
      
      // Track completed courses
      const completedCourses = JSON.parse(localStorage.getItem(`completed_courses_${user.id}`) || '[]');
      if (!completedCourses.includes(result.courseId)) {
        completedCourses.push(result.courseId);
        localStorage.setItem(`completed_courses_${user.id}`, JSON.stringify(completedCourses));
      }
      
      // Prepare and save certificate data
      const certData = {
        studentName: user.name,
        courseId: result.courseId,
        courseTitle: getCourseTitle(result.courseId),
        score: result.score,
        total: result.total,
        percentage: result.percentage,
        date: new Date().toLocaleDateString(),
        timestamp: Date.now(),
        certificateId: 'NEXUS-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase()
      };
      
      // Save certificate to user's certificates list
      const certificates = JSON.parse(localStorage.getItem(`certificates_${user.id}`) || '[]');
      // Check if already exists
      const existingIndex = certificates.findIndex(c => c.courseId === result.courseId);
      if (existingIndex !== -1) {
        certificates[existingIndex] = certData;
      } else {
        certificates.push(certData);
      }
      localStorage.setItem(`certificates_${user.id}`, JSON.stringify(certificates));
      
      // Dispatch storage event to notify CourseOverview
      window.dispatchEvent(new Event('storage'));
    }
  }, [result, passed, user, navigate]);

  const getCourseTitle = (courseId) => {
    const titles = {
      1: 'Web Development Fundamentals',
      2: 'Advanced HTML & CSS',
      3: 'JavaScript Mastery',
      4: 'React.js Development',
      5: 'Node.js Development',
      6: 'MongoDB Database',
      7: 'MERN Stack Development',
      8: 'Python Programming',
      9: 'Data Structures',
      10: 'Algorithms',
      11: 'Java Programming',
      12: 'C Programming',
      13: 'Artificial Intelligence',
      14: 'Machine Learning',
      15: 'Cyber Security',
      16: 'Cloud Computing',
      17: 'Software Testing',
      18: 'Mobile App Development',
      19: 'UI/UX Design',
      20: 'DevOps Engineering'
    };
    return titles[courseId] || `Course ${courseId}`;
  };

  const handleBackToCourse = () => {
    localStorage.removeItem('last_exam_result');
    window.dispatchEvent(new Event('storage'));
    // Go back to Course Overview page
    navigate(`/course/${result?.courseId}`);
  };

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="rounded-2xl p-8 text-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <i className="fas fa-spinner fa-pulse text-4xl mb-4" style={{ color: 'var(--text-primary)' }}></i>
          <p style={{ color: 'var(--text-secondary)' }}>Loading your results...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Navbar */}
      <nav className="sticky top-0 z-50" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <i className="fas fa-brain text-white text-xl"></i>
            </div>
            <span className="text-xl font-bold gradient-text">Nexus Exam</span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="relative w-10 h-10 rounded-full overflow-hidden transition-all duration-300 hover:scale-110"
              style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
              aria-label="Toggle theme"
            >
              <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? 'rotate-0' : 'rotate-180'}`}>
                {isDark ? (
                  <i className="fas fa-moon text-yellow-400 text-lg"></i>
                ) : (
                  <i className="fas fa-sun text-orange-500 text-lg"></i>
                )}
              </div>
              <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? '-rotate-180' : 'rotate-0'}`}>
                {isDark ? (
                  <i className="fas fa-sun text-orange-500 text-lg"></i>
                ) : (
                  <i className="fas fa-moon text-yellow-400 text-lg"></i>
                )}
              </div>
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto max-w-4xl py-8 px-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-2xl p-8"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          <div className="text-center">
            {passed ? (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 10 }}
                >
                  <i className="fas fa-trophy text-7xl text-yellow-400 mb-4"></i>
                </motion.div>
                <h1 className="text-4xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>🎉 Congratulations! You Passed! 🎉</h1>
                <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>You have successfully completed the course!</p>
                <p className="mt-2 text-sm" style={{ color: 'var(--gradient-start)' }}>✓ Certificate has been issued. View it on the Course Overview page.</p>
              </>
            ) : (
              <>
                <i className="fas fa-frown text-7xl text-red-400 mb-4"></i>
                <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Better Luck Next Time!</h1>
                <p className="text-lg" style={{ color: 'var(--text-secondary)' }}>You can retake the exam anytime to improve your score.</p>
              </>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6 my-8">
            <div className="rounded-xl p-6 text-center" style={{ background: 'var(--bg-tertiary)' }}>
              <p className="text-sm mb-2" style={{ color: 'var(--text-tertiary)' }}>Your Score</p>
              <p className="text-5xl font-bold text-yellow-400">{result.score}/{result.total}</p>
              <p className="text-2xl mt-2" style={{ color: 'var(--text-primary)' }}>{result.percentage.toFixed(1)}%</p>
            </div>
            <div className="rounded-xl p-6 text-center" style={{ background: 'var(--bg-tertiary)' }}>
              <p className="text-sm mb-2" style={{ color: 'var(--text-tertiary)' }}>Status</p>
              <p className={`text-3xl font-bold ${passed ? 'text-green-400' : 'text-red-400'}`}>
                {passed ? '✅ PASS' : '❌ FAIL'}
              </p>
              <p className="text-sm mt-2" style={{ color: 'var(--text-tertiary)' }}>Passing Score: 60%</p>
            </div>
          </div>

          <div className="rounded-xl p-6 mb-8" style={{ background: 'var(--bg-tertiary)' }}>
            <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>📋 Exam Details</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                <i className="fas fa-user mr-2 text-purple-400"></i>Student: {result.userName}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                <i className="fas fa-calendar mr-2 text-purple-400"></i>Date: {new Date(result.timestamp).toLocaleString()}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                <i className="fas fa-exclamation-triangle mr-2 text-yellow-400"></i>Warnings: {result.warnings || 0}
              </p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                <i className="fas fa-percent mr-2 text-green-400"></i>Percentage: {result.percentage.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleBackToCourse}
              className="flex-1 py-3 rounded-xl font-semibold transition hover:scale-105"
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
            >
              <i className="fas fa-arrow-left mr-2"></i>Back to Course Overview
            </button>
            <button
              onClick={() => navigate('/courses')}
              className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold transition hover:scale-105"
            >
              <i className="fas fa-th-large mr-2"></i>All Courses
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ExamResult;