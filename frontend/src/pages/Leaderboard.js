import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

const Leaderboard = () => {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [leaderboard, setLeaderboard] = useState([]);
  const [myResults, setMyResults] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchLeaderboard();
    const stored = localStorage.getItem('viewResults');
    if (stored) {
      setMyResults(JSON.parse(stored));
      localStorage.removeItem('viewResults');
    }
  }, []);
  
  const fetchLeaderboard = async () => {
    try {
      // For demo purposes, get data from localStorage since backend might not exist
      const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
      
      // Group by user and get best score
      const userBestScores = {};
      examResults.forEach(result => {
        if (result.passed) {
          if (!userBestScores[result.userId] || result.percentage > userBestScores[result.userId].percentage) {
            userBestScores[result.userId] = {
              userName: result.userName,
              userId: result.userId,
              bestScore: result.percentage,
              timestamp: result.timestamp
            };
          }
        }
      });
      
      const leaderboardData = Object.values(userBestScores)
        .sort((a, b) => b.bestScore - a.bestScore)
        .slice(0, 50);
      
      setLeaderboard(leaderboardData);
    } catch (err) {
      console.error('Error fetching leaderboard', err);
    }
    setLoading(false);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div style={{ color: 'var(--text-primary)' }}>
          <i className="fas fa-spinner fa-spin mr-2"></i>Loading...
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
            
            <button 
              onClick={() => navigate('/courses')} 
              className="px-4 py-2 rounded-xl transition hover:bg-surface-hover"
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
            >
              <i className="fas fa-arrow-left mr-2"></i>Back to Courses
            </button>
          </div>
        </div>
      </nav>
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center">
              <i className="fas fa-trophy text-white text-2xl"></i>
            </div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Global Leaderboard</h1>
          </div>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Leaderboard */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="p-4 border-b" style={{ background: 'var(--bg-tertiary)', borderColor: 'var(--border)' }}>
                <div className="grid grid-cols-3 font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  <div>Rank</div>
                  <div>Student Name</div>
                  <div className="text-right">Best Score</div>
                </div>
              </div>
              <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
                {leaderboard.map((entry, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ x: -50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    className="grid grid-cols-3 p-4"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    <div className="font-bold">
                      {idx === 0 && <i className="fas fa-crown text-yellow-400 mr-2"></i>}
                      {idx === 1 && <i className="fas fa-medal text-gray-400 mr-2"></i>}
                      {idx === 2 && <i className="fas fa-medal text-amber-600 mr-2"></i>}
                      #{idx + 1}
                    </div>
                    <div>{entry.userName || `Student ${entry.userId}`}</div>
                    <div className="text-right font-semibold" style={{ color: 'var(--gradient-start)' }}>{entry.bestScore?.toFixed(1)}%</div>
                  </motion.div>
                ))}
                
                {leaderboard.length === 0 && (
                  <div className="text-center py-8" style={{ color: 'var(--text-tertiary)' }}>
                    <i className="fas fa-chart-line text-4xl mb-2 opacity-50"></i>
                    <p>No leaderboard data available yet</p>
                    <p className="text-xs mt-1">Complete exams to appear on the leaderboard</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* My Results */}
          <div>
            <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <i className="fas fa-chart-line" style={{ color: 'var(--gradient-start)' }}></i>
                My Performance History
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {myResults.length > 0 ? (
                  myResults.map((result, idx) => (
                    <div key={idx} className="p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                      <div className="flex justify-between items-center">
                        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{new Date(result.timestamp || result.submittedAt).toLocaleDateString()}</span>
                        <span className="font-bold" style={{ color: 'var(--gradient-start)' }}>{result.percentage?.toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Score: {result.score}/{result.total}</span>
                        {result.warnings > 0 && (
                          <span className="text-red-400 text-xs"><i className="fas fa-exclamation-triangle mr-1"></i>{result.warnings} warnings</span>
                        )}
                      </div>
                      <div className="mt-2">
                        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
                          <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500" style={{ width: `${result.percentage}%` }}></div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8" style={{ color: 'var(--text-tertiary)' }}>
                    <i className="fas fa-history text-3xl mb-2 opacity-50"></i>
                    <p>No exam records found</p>
                    <p className="text-xs mt-1">Complete an exam to see your results here</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Stats Card */}
            <div className="mt-4 rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Your Best Rank</p>
                  <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                    {leaderboard.findIndex(entry => entry.userId === myResults[0]?.userId) + 1 || '-'}
                  </p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Total Exams</p>
                  <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{myResults.length}</p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Best Score</p>
                  <p className="text-2xl font-bold" style={{ color: 'var(--gradient-start)' }}>
                    {Math.max(...myResults.map(r => r.percentage || 0), 0).toFixed(0)}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;