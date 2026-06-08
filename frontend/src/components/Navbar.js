import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const Navbar = ({ user, showLogin, showProfile }) => {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <nav style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      padding: '1rem 0',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div className="container mx-auto px-4 flex justify-between items-center">
        {/* Logo */}
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => navigate('/')}
        >
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <i className="fas fa-brain text-white text-xl"></i>
          </div>
          <span style={{
            fontSize: '1.5rem',
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}>Nexus Exam</span>
        </div>
        
        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* ========== THEME TOGGLE BUTTON ========== */}
          <button
            onClick={toggleTheme}
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              background: isDark ? '#334155' : '#e2e8f0',
              border: `1px solid ${isDark ? '#475569' : '#cbd5e1'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
            }}
            className="hover:scale-110"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? (
              // Sun icon for light mode
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="5" fill="#fbbf24" stroke="#fbbf24" strokeWidth="2"/>
                <path d="M12 1V3M12 21V23M23 12H21M3 12H1M19.07 4.93L17.66 6.34M6.34 17.66L4.93 19.07M19.07 19.07L17.66 17.66M6.34 6.34L4.93 4.93" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            ) : (
              // Moon icon for dark mode
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 3C12 6.866 15.134 10 19 10C19 13.866 22.134 17 26 17" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round"/>
                <path d="M5 14C5 18.418 8.582 22 13 22" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round"/>
                <path d="M12 3C9 3 6 5 6 9C6 13 9 16 13 16C17 16 19 13 19 10" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            )}
          </button>
          
          {user ? (
            <>
              <button 
                onClick={() => navigate('/courses')} 
                style={{ color: 'var(--text-secondary)' }}
                className="hidden md:inline-block px-4 py-2 rounded-xl hover:bg-surface-hover transition"
              >
                <i className="fas fa-book mr-2"></i> Courses
              </button>
              
              <button 
                onClick={() => navigate('/profile')} 
                style={{ color: 'var(--text-secondary)' }}
                className="hidden md:inline-block px-4 py-2 rounded-xl hover:bg-surface-hover transition"
              >
                <i className="fas fa-user mr-2"></i> Profile
              </button>
              
              {/* User Menu */}
              <div className="relative">
                <button 
                  onClick={() => setShowMenu(!showMenu)} 
                  style={{ background: 'var(--bg-tertiary)' }}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl"
                >
                  <div style={{
                    width: '32px',
                    height: '32px',
                    background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <i className="fas fa-user text-white text-sm"></i>
                  </div>
                  <span style={{ color: 'var(--text-primary)' }} className="hidden md:inline">{user.name?.split(' ')[0] || user.name}</span>
                  <i className="fas fa-chevron-down text-xs" style={{ color: 'var(--text-tertiary)' }}></i>
                </button>
                
                {showMenu && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '100%',
                    marginTop: '8px',
                    width: '200px',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)',
                    zIndex: 50,
                  }}>
                    <div style={{ padding: '12px', borderBottom: '1px solid var(--border)' }}>
                      <p style={{ fontWeight: 'bold', color: 'var(--text-primary)' }}>{user.name}</p>
                      <p style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>{user.email}</p>
                    </div>
                    <div style={{ padding: '8px' }}>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          navigate('/profile');
                        }}
                        style={{ color: 'var(--text-secondary)' }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-hover transition"
                      >
                        <i className="fas fa-user-circle mr-2"></i> My Profile
                      </button>
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          navigate('/courses');
                        }}
                        style={{ color: 'var(--text-secondary)' }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-hover transition"
                      >
                        <i className="fas fa-book mr-2"></i> My Courses
                      </button>
                      <button
                        onClick={handleLogout}
                        style={{ color: '#ef4444' }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-500/10 transition"
                      >
                        <i className="fas fa-sign-out-alt mr-2"></i> Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button 
              onClick={showLogin} 
              style={{
                background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                color: 'white',
              }}
              className="px-6 py-2 rounded-xl font-semibold transition hover:scale-105"
            >
              <i className="fas fa-sign-in-alt mr-2"></i>Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;