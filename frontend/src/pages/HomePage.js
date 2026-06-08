import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

const HomePage = () => {
  const navigate = useNavigate();
  const { user, login } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Function to log login activity
  const logLoginActivity = (user) => {
    const loginLogs = JSON.parse(localStorage.getItem('login_activity') || '[]');
    loginLogs.unshift({
      id: Date.now(),
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      action: 'login',
      timestamp: Date.now(),
      date: new Date().toLocaleString()
    });
    // Keep only last 100 logs
    const trimmed = loginLogs.slice(0, 100);
    localStorage.setItem('login_activity', JSON.stringify(trimmed));
    window.dispatchEvent(new Event('storage'));
  };

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      // User is already logged in, redirect based on role
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/courses');
      }
    }
  }, [user, navigate]);

  // Initialize admin user only once
  useEffect(() => {
    const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const adminExists = users.some(u => u.email === 'admin@nexus.com');
    
    if (!adminExists) {
      const adminUser = {
        id: 'admin_1',
        name: 'Administrator',
        email: 'admin@nexus.com',
        password: 'admin123',
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      users.push(adminUser);
      localStorage.setItem('registered_users', JSON.stringify(users));
    }
  }, []);

  const handleStudentLogin = () => {
    if (!loginEmail || !loginPassword) {
      toast.error('Please enter email and password');
      return;
    }

    const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const user = users.find(u => u.email === loginEmail && u.password === loginPassword && u.role === 'student');
    
    if (user) {
      login(user, 'dummy_token_' + Date.now());
      logLoginActivity(user); // Add login activity tracking
      toast.success(`Welcome back, ${user.name}!`);
      // Navigation will happen in useEffect after user state updates
      setShowLoginModal(false);
      setLoginEmail('');
      setLoginPassword('');
    } else {
      // Check if email exists but password wrong
      const emailExists = users.some(u => u.email === loginEmail);
      if (emailExists) {
        toast.error('Incorrect password. Please try again.');
      } else {
        toast.error('No account found. Please register first.');
      }
    }
  };

  const handleAdminLogin = () => {
    if (loginEmail === 'admin@nexus.com' && loginPassword === 'admin123') {
      const adminUser = {
        id: 'admin_1',
        name: 'Administrator',
        email: 'admin@nexus.com',
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      login(adminUser, 'admin_token_' + Date.now());
      logLoginActivity(adminUser); // Add login activity tracking for admin
      toast.success('Welcome, Administrator!');
      setShowLoginModal(false);
      setLoginEmail('');
      setLoginPassword('');
    } else {
      toast.error('Invalid admin credentials!\nUse: admin@nexus.com / admin123');
    }
  };

  const handleStudentRegister = () => {
    // Validation
    if (!regName.trim()) {
      toast.error('Please enter your full name');
      return;
    }
    if (!regEmail.trim()) {
      toast.error('Please enter your email');
      return;
    }
    if (!regEmail.includes('@') || !regEmail.includes('.')) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (!regPassword) {
      toast.error('Please enter a password');
      return;
    }
    if (regPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
    
    // Check for duplicate email
    if (users.find(u => u.email === regEmail)) {
      toast.error('Email already registered! Please login instead.');
      return;
    }

    // Create new user
    const newUser = {
      id: 'user_' + Date.now(),
      name: regName,
      email: regEmail,
      password: regPassword,
      role: 'student',
      createdAt: new Date().toISOString(),
      enrolledCourses: [],
      completedCourses: [],
      courseProgress: {},
      examAttempts: {},
      lastExamDate: {}
    };

    users.push(newUser);
    localStorage.setItem('registered_users', JSON.stringify(users));
    
    toast.success('Registration successful! Please login.');
    setShowRegisterModal(false);
    setShowLoginModal(true);
    
    // Clear registration form
    setRegName('');
    setRegEmail('');
    setRegPassword('');
  };

  // If user is logged in, don't show the homepage content (will redirect)
  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p style={{ color: 'var(--text-secondary)' }}>Redirecting...</p>
        </div>
      </div>
    );
  }

  const features = [
    { icon: 'fas fa-shield-alt', title: 'AI Proctoring', desc: 'Advanced face detection and real-time monitoring', color: 'from-blue-500 to-cyan-500' },
    { icon: 'fas fa-brain', title: 'Smart Assessments', desc: 'AI-generated questions with adaptive difficulty', color: 'from-purple-500 to-pink-500' },
    { icon: 'fas fa-certificate', title: 'Certification', desc: 'Get certified upon successful completion', color: 'from-green-500 to-emerald-500' },
    { icon: 'fas fa-chart-line', title: 'Analytics', desc: 'Detailed performance insights and reports', color: 'from-orange-500 to-red-500' },
    { icon: 'fas fa-video', title: 'Live Monitoring', desc: 'Real-time webcam and screen tracking', color: 'from-cyan-500 to-blue-500' },
    { icon: 'fas fa-trophy', title: 'Leaderboard', desc: 'Compete with learners worldwide', color: 'from-yellow-500 to-orange-500' },
  ];

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse delay-2000"></div>
      </div>

      {/* Navbar */}
      <nav className="navbar" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <i className="fas fa-brain text-white text-xl"></i>
            </div>
            <span className="text-xl font-bold gradient-text">
              Nexus<span className="text-purple-500">Exam</span>
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="relative w-12 h-12 rounded-full overflow-hidden transition-all duration-300 hover:scale-110"
              style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
              aria-label="Toggle theme"
            >
              <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? 'rotate-0' : 'rotate-180'}`}>
                {isDark ? (
                  <i className="fas fa-moon text-yellow-400 text-xl"></i>
                ) : (
                  <i className="fas fa-sun text-orange-500 text-xl"></i>
                )}
              </div>
              <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? '-rotate-180' : 'rotate-0'}`}>
                {isDark ? (
                  <i className="fas fa-sun text-orange-500 text-xl"></i>
                ) : (
                  <i className="fas fa-moon text-yellow-400 text-xl"></i>
                )}
              </div>
            </button>
            
            {/* Login Button */}
            <button 
              onClick={() => setShowLoginModal(true)} 
              className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white font-semibold hover:shadow-lg transition-all hover:scale-105"
            >
              <i className="fas fa-sign-in-alt mr-2"></i>Login
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <div className="inline-block px-4 py-1.5 bg-purple-500/20 backdrop-blur-sm rounded-full border border-purple-500/30 mb-6">
            <span className="text-purple-300 text-sm">✨ AI-Powered Assessment Platform</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="gradient-text">Intelligent Online</span>
            <br />
            <span className="text-primary">Examination System</span>
          </h1>
          
          <p className="text-xl text-secondary max-w-2xl mx-auto mb-10">
            Experience the future of online assessments with AI proctoring, 
            real-time monitoring, and intelligent question generation.
          </p>
          
          <div className="flex gap-4 justify-center">
            <button 
              onClick={() => setShowLoginModal(true)} 
              className="px-8 py-3.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-white font-semibold hover:shadow-xl transition-all hover:scale-105"
            >
              <i className="fas fa-rocket mr-2"></i>Get Started
            </button>
            <button className="px-8 py-3.5 bg-surface hover:bg-surface-hover rounded-full text-primary font-semibold border border-border transition-all">
              <i className="fas fa-play mr-2"></i>Watch Demo
            </button>
          </div>
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="grid md:grid-cols-4 gap-6 mt-20"
        >
          <div className="text-center p-6 bg-surface/50 backdrop-blur-sm rounded-2xl border border-border">
            <div className="text-3xl font-bold text-purple-500">10K+</div>
            <div className="text-secondary mt-1">Active Students</div>
          </div>
          <div className="text-center p-6 bg-surface/50 backdrop-blur-sm rounded-2xl border border-border">
            <div className="text-3xl font-bold text-purple-500">500+</div>
            <div className="text-secondary mt-1">Courses</div>
          </div>
          <div className="text-center p-6 bg-surface/50 backdrop-blur-sm rounded-2xl border border-border">
            <div className="text-3xl font-bold text-purple-500">98%</div>
            <div className="text-secondary mt-1">Satisfaction Rate</div>
          </div>
          <div className="text-center p-6 bg-surface/50 backdrop-blur-sm rounded-2xl border border-border">
            <div className="text-3xl font-bold text-purple-500">24/7</div>
            <div className="text-secondary mt-1">Support</div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="grid md:grid-cols-3 gap-6 mt-20"
        >
          {features.map((feature, idx) => (
            <div
              key={idx}
              className="group p-6 glass-card hover:bg-surface-hover transition-all hover:-translate-y-2"
            >
              <div className={`w-14 h-14 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <i className={`${feature.icon} text-white text-2xl`}></i>
              </div>
              <h3 className="text-xl font-semibold text-primary mb-2">{feature.title}</h3>
              <p className="text-secondary">{feature.desc}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="modal-content max-w-md w-full"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Welcome Back</h2>
              <button onClick={() => setShowLoginModal(false)} className="text-tertiary hover:text-primary text-2xl">&times;</button>
            </div>
            
            <div className="space-y-4">
              <input
                type="email"
                placeholder="Email address"
                className="input-modern"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                className="input-modern"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
              
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleStudentLogin}
                  className="flex-1 py-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl text-white font-semibold hover:shadow-lg transition"
                >
                  <i className="fas fa-user-graduate mr-2"></i>Student Login
                </button>
                <button
                  onClick={handleAdminLogin}
                  className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold hover:shadow-lg transition"
                >
                  <i className="fas fa-user-shield mr-2"></i>Admin Login
                </button>
              </div>
              
              <p className="text-center text-tertiary text-sm">
                New student?{' '}
                <button
                  onClick={() => {
                    setShowLoginModal(false);
                    setShowRegisterModal(true);
                  }}
                  className="text-purple-500 hover:underline"
                >
                  Create an account
                </button>
              </p>
            </div>
          </motion.div>
        </div>
      )}

      {/* Register Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="modal-content max-w-md w-full"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Create Account</h2>
              <button onClick={() => setShowRegisterModal(false)} className="text-tertiary hover:text-primary text-2xl">&times;</button>
            </div>
            
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Full name"
                className="input-modern"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
              />
              <input
                type="email"
                placeholder="Email address"
                className="input-modern"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
              />
              <input
                type="password"
                placeholder="Password (min 6 characters)"
                className="input-modern"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
              />
              
              <button
                onClick={handleStudentRegister}
                className="w-full py-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl text-white font-semibold hover:shadow-lg transition"
              >
                <i className="fas fa-user-plus mr-2"></i>Create Account
              </button>
              
              <p className="text-center text-tertiary text-sm">
                Already have an account?{' '}
                <button
                  onClick={() => {
                    setShowRegisterModal(false);
                    setShowLoginModal(true);
                  }}
                  className="text-purple-500 hover:underline"
                >
                  Login here
                </button>
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default HomePage;