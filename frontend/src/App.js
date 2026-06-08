import React, { createContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import HomePage from './pages/HomePage';
import CoursesPage from './pages/CoursesPage';
import CourseOverview from './pages/CourseOverview';
import CourseDetail from './pages/CourseDetail';
import FinalExam from './pages/FinalExam';
import ExamResult from './pages/ExamResult';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import Certificate from './pages/Certificate';
import StudentDashboard from './pages/StudentDashboard';

export const AuthContext = createContext();

function AppContent() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing session when app loads
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    
    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(storedToken);
        console.log('Session restored for user:', parsedUser.email);
      } catch (error) {
        console.error('Error restoring session:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  // Function to log logout activity
  const logLogoutActivity = (userData) => {
    if (!userData || !userData.id) return;
    
    const loginLogs = JSON.parse(localStorage.getItem('login_activity') || '[]');
    loginLogs.unshift({
      id: Date.now(),
      userId: userData.id,
      userName: userData.name,
      userEmail: userData.email,
      action: 'logout',
      timestamp: Date.now(),
      date: new Date().toLocaleString()
    });
    // Keep only last 100 logs
    const trimmed = loginLogs.slice(0, 100);
    localStorage.setItem('login_activity', JSON.stringify(trimmed));
    window.dispatchEvent(new Event('storage'));
  };

  const login = (userData, tokenData) => {
    setUser(userData);
    setToken(tokenData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', tokenData);
  };

  const logout = () => {
    // Log logout activity before clearing user data
    if (user) {
      logLogoutActivity(user);
    }
    
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    // Don't remove registered_users on logout
  };

  const register = (userData) => {
    const existingUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    
    const emailExists = existingUsers.some(user => user.email === userData.email);
    
    if (emailExists) {
      throw new Error('This email is already registered. Please login instead.');
    }
    
    existingUsers.push(userData);
    localStorage.setItem('registered_users', JSON.stringify(existingUsers));
    
    const newToken = 'user_' + Date.now();
    setUser(userData);
    setToken(newToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', newToken);
    
    return userData;
  };

  // Show loading screen while checking session
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading your session...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, register, loading }}>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--surface)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: 'white',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: 'white',
            },
          },
        }}
      />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/courses" element={<CoursesPage />} />
          <Route path="/course/:courseId" element={<CourseOverview />} />
          <Route path="/course-content/:courseId" element={<CourseDetail />} />
          <Route path="/final-exam/:courseId" element={<FinalExam />} />
          <Route path="/exam-result" element={<ExamResult />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/certificate/:courseId" element={<Certificate />} />
          <Route path="/student-dashboard" element={<StudentDashboard />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;