import React, { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

const ExamInterface = () => {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [violations, setViolations] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  
  useEffect(() => {
    const storedQuestions = localStorage.getItem('examQuestions');
    const duration = parseInt(localStorage.getItem('examDuration'));
    const startTime = parseInt(localStorage.getItem('examStartTime'));
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const remaining = Math.max(0, duration - elapsed);
    
    if (storedQuestions) {
      const qs = JSON.parse(storedQuestions);
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(undefined));
      setTimeLeft(remaining);
    }
    
    // Webcam initialization
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(stream => {
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => toast.error('Webcam access required for exam'));
    
    // Tab switch detection
    const handleVisibility = () => {
      if (document.hidden) {
        setViolations(prev => {
          const newViolations = prev + 1;
          toast.error(`⚠️ Tab switch detected! Violation ${newViolations}`);
          return newViolations;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    
    // Copy/paste prevention
    const preventAction = (e) => {
      e.preventDefault();
      toast.error('Copy/Paste is disabled during exam');
      return false;
    };
    document.addEventListener('copy', preventAction);
    document.addEventListener('paste', preventAction);
    document.addEventListener('cut', preventAction);
    
    // Timer
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
      document.removeEventListener('copy', preventAction);
      document.removeEventListener('paste', preventAction);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);
  
  const submitExam = async () => {
    if (submitting) return;
    setSubmitting(true);
    
    const examId = localStorage.getItem('currentExamId');
    try {
      // For demo purposes, we'll simulate submission since backend might not exist
      // const { data } = await axios.post(`/exams/submit/${examId}`, {
      //   answers,
      //   violations,
      //   tabSwitches: violations
      // });
      
      // Simulate successful submission
      const correctAnswers = questions.filter((q, idx) => answers[idx] === q.correct).length;
      const score = correctAnswers;
      const total = questions.length;
      
      toast.success(`Exam submitted! Score: ${score}/${total}`);
      localStorage.removeItem('examQuestions');
      localStorage.removeItem('examDuration');
      localStorage.removeItem('examStartTime');
      localStorage.removeItem('currentExamId');
      navigate('/courses');
    } catch (err) {
      toast.error('Error submitting exam');
      setSubmitting(false);
    }
  };
  
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  
  if (!questions.length) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div style={{ color: 'var(--text-primary)' }}>Loading exam questions...</div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div className="sticky top-0 z-50" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>AI Proctoring Active</span>
              {violations > 0 && (
                <span className="text-xs px-2 py-1 rounded-full bg-red-500/20 text-red-400">
                  Violations: {violations}
                </span>
              )}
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
              
              <div className="text-3xl font-mono font-bold" style={{ color: 'var(--gradient-start)' }}>
                {formatTime(timeLeft)}
              </div>
              
              <button 
                onClick={submitExam}
                disabled={submitting}
                className="px-6 py-2 bg-red-500 hover:bg-red-600 rounded-xl text-white font-semibold transition disabled:opacity-50"
              >
                {submitting ? <i className="fas fa-spinner fa-spin"></i> : 'Submit Exam'}
              </button>
            </div>
          </div>
          
          {violations > 0 && (
            <div className="mt-2 p-2 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-xs">
              <i className="fas fa-exclamation-triangle mr-2"></i>
              Violations detected: {violations}. Multiple violations may result in disqualification.
            </div>
          )}
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Webcam */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline 
                className="w-full rounded-xl bg-black"
                style={{ transform: 'scaleX(-1)' }}
              />
              <p className="text-center text-sm mt-3" style={{ color: 'var(--text-tertiary)' }}>
                <i className="fas fa-video mr-1"></i> Monitoring in progress
              </p>
            </div>
            <div className="mt-3 rounded-xl p-2 text-center border" style={{ background: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
              <p className="text-yellow-500 text-xs">
                <i className="fas fa-info-circle mr-1"></i>
                Keep your face visible in the camera
              </p>
            </div>
          </div>
          
          {/* Questions */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -100, opacity: 0 }}
                className="rounded-2xl p-6"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2" style={{ color: 'var(--text-tertiary)' }}>
                    <span>Question {currentIndex + 1} of {questions.length}</span>
                    <span>{Math.round(progress)}% Complete</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                    <div className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
                
                <h3 className="text-xl font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>
                  {currentQuestion?.text}
                </h3>
                
                <div className="space-y-3">
                  {currentQuestion?.options.map((option, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ scale: 1.02 }}
                      className={`p-4 rounded-xl cursor-pointer transition-all ${
                        answers[currentIndex] === idx 
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' 
                          : 'hover:bg-surface-hover'
                      }`}
                      style={answers[currentIndex] === idx ? {} : { background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                      onClick={() => {
                        const newAnswers = [...answers];
                        newAnswers[currentIndex] = idx;
                        setAnswers(newAnswers);
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          answers[currentIndex] === idx ? 'border-white' : 'border-secondary'
                        }`}>
                          {answers[currentIndex] === idx && <div className="w-3 h-3 bg-white rounded-full"></div>}
                        </div>
                        <span>{String.fromCharCode(65+idx)}. {option}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                <div className="flex justify-between mt-8">
                  <button
                    onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                    disabled={currentIndex === 0}
                    className="px-6 py-2 rounded-xl font-semibold transition disabled:opacity-50"
                    style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
                  >
                    <i className="fas fa-chevron-left mr-2"></i>Previous
                  </button>
                  {currentIndex < questions.length - 1 ? (
                    <button
                      onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
                      className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold hover:shadow-lg transition"
                    >
                      Next<i className="fas fa-chevron-right ml-2"></i>
                    </button>
                  ) : (
                    <button
                      onClick={submitExam}
                      className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl text-white font-semibold hover:shadow-lg transition"
                    >
                      <i className="fas fa-check-circle mr-2"></i>Submit Exam
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
            
            {/* Question Navigator */}
            <div className="mt-4 rounded-xl p-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex flex-wrap gap-2 justify-center">
                {questions.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-8 h-8 rounded-lg text-sm font-semibold transition ${
                      answers[idx] !== undefined 
                        ? 'bg-green-500 text-white' 
                        : idx === currentIndex 
                          ? 'bg-purple-500 text-white' 
                          : ''
                    }`}
                    style={answers[idx] !== undefined ? {} : idx === currentIndex ? {} : { background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
              <p className="text-center text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>
                <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-1"></span> Answered
                <span className="inline-block w-3 h-3 rounded-full bg-purple-500 ml-3 mr-1"></span> Current
                <span className="inline-block w-3 h-3 rounded-full ml-3 mr-1" style={{ background: 'var(--bg-tertiary)' }}></span> Pending
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamInterface;