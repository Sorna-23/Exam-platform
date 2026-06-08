import React, { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/');
    } else {
      // Redirect to courses page after a short delay
      const timer = setTimeout(() => {
        navigate('/courses');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [user, navigate]);

  // Show loading/redirecting screen
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
      {/* Theme Toggle Button - Top Right Corner */}
      <div className="fixed top-4 right-4 z-50">
        <button
          onClick={toggleTheme}
          className="relative w-10 h-10 rounded-full overflow-hidden transition-all duration-300 hover:scale-110 shadow-lg"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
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

      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <h2 className="text-xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Redirecting to Dashboard</h2>
        <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Taking you to your courses...</p>
      </div>
    </div>
  );
};

export default StudentDashboard;