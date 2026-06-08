import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Get users from registered_users (not users)
    const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
    
    // Find user by email
    const user = users.find(u => u.email === formData.email);
    
    if (!user) {
      setError('No account found with this email. Please register first.');
      setIsLoading(false);
      return;
    }
    
    if (user.password !== formData.password) {
      setError('Incorrect password. Please try again.');
      setIsLoading(false);
      return;
    }
    
    // Login successful
    login(user);
    setIsLoading(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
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

      <div className="max-w-md w-full rounded-2xl p-8" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-graduation-cap text-white text-2xl"></i>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Welcome Back</h1>
          <p className="text-sm mt-2" style={{ color: 'var(--text-tertiary)' }}>Sign in to continue your learning journey</p>
        </div>
        
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-sm">
            <i className="fas fa-exclamation-triangle mr-2"></i>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              placeholder="Enter your email"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              placeholder="Enter your password"
            />
          </div>
          
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold transition hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            {isLoading ? (
              <i className="fas fa-spinner fa-spin mr-2"></i>
            ) : (
              <i className="fas fa-sign-in-alt mr-2"></i>
            )}
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        
        <p className="text-center text-sm mt-6" style={{ color: 'var(--text-tertiary)' }}>
          Don't have an account?{' '}
          <Link to="/register" className="text-purple-500 hover:text-purple-400 font-semibold">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;