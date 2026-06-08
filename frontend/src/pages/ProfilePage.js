import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  const [certificates, setCertificates] = useState([]);
  const [badges, setBadges] = useState([]);
  const [courseProgress, setCourseProgress] = useState({});
  const [stats, setStats] = useState({
    totalCertificates: 0,
    averageScore: 0,
    totalModulesCompleted: 0,
    totalTopicsCompleted: 0
  });
  const [loading, setLoading] = useState(true);
  const [showCertificateModal, setShowCertificateModal] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  // All 20 courses
  const allCourses = [
    { id: 1, title: 'Web Development Fundamentals', icon: '🌐', color: 'from-blue-500 to-cyan-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 2, title: 'Advanced HTML & CSS', icon: '🎨', color: 'from-orange-500 to-red-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 3, title: 'JavaScript Mastery', icon: '🟡', color: 'from-yellow-500 to-amber-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 4, title: 'React.js Development', icon: '⚛️', color: 'from-cyan-500 to-blue-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 5, title: 'Node.js Development', icon: '🟢', color: 'from-green-500 to-emerald-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 6, title: 'MongoDB Database', icon: '🍃', color: 'from-green-600 to-teal-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 7, title: 'MERN Stack Development', icon: '⚡', color: 'from-purple-500 to-pink-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 8, title: 'Python Programming', icon: '🐍', color: 'from-blue-600 to-indigo-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 9, title: 'Data Structures', icon: '📊', color: 'from-teal-500 to-green-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 10, title: 'Algorithms', icon: '⚙️', color: 'from-gray-600 to-gray-800', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 11, title: 'Java Programming', icon: '☕', color: 'from-red-600 to-orange-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 12, title: 'C Programming', icon: '🔵', color: 'from-blue-500 to-purple-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 13, title: 'Artificial Intelligence', icon: '🤖', color: 'from-purple-600 to-pink-600', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 14, title: 'Machine Learning', icon: '📈', color: 'from-blue-500 to-green-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 15, title: 'Cyber Security', icon: '🔒', color: 'from-red-600 to-red-800', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 16, title: 'Cloud Computing', icon: '☁️', color: 'from-sky-500 to-blue-600', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 17, title: 'Software Testing', icon: '🧪', color: 'from-emerald-500 to-teal-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 18, title: 'Mobile App Development', icon: '📱', color: 'from-green-500 to-blue-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 19, title: 'UI/UX Design', icon: '🎨', color: 'from-pink-500 to-purple-500', modules: 10, topicsPerModule: 3, totalTopics: 30 },
    { id: 20, title: 'DevOps Engineering', icon: '🚀', color: 'from-orange-500 to-yellow-500', modules: 10, topicsPerModule: 3, totalTopics: 30 }
  ];

  // Badge definitions
  const badgeDefinitions = [
    { id: 1, name: '🥉 Bronze Learner', description: 'Completed 5 modules', icon: 'fa-medal', color: 'from-orange-500 to-amber-500', requirement: { type: 'modules', count: 5 } },
    { id: 2, name: '🥈 Silver Scholar', description: 'Completed 20 modules', icon: 'fa-medal', color: 'from-gray-400 to-gray-500', requirement: { type: 'modules', count: 20 } },
    { id: 3, name: '🥇 Gold Master', description: 'Completed 50 modules', icon: 'fa-medal', color: 'from-yellow-500 to-amber-500', requirement: { type: 'modules', count: 50 } },
    { id: 4, name: '💎 Platinum Pro', description: 'Completed 100 modules', icon: 'fa-gem', color: 'from-cyan-500 to-blue-500', requirement: { type: 'modules', count: 100 } },
    { id: 5, name: '📚 Topic Explorer', description: 'Completed 10 topics', icon: 'fa-book-open', color: 'from-green-500 to-emerald-500', requirement: { type: 'topics', count: 10 } },
    { id: 6, name: '🎯 Topic Master', description: 'Completed 50 topics', icon: 'fa-bullseye', color: 'from-blue-500 to-indigo-500', requirement: { type: 'topics', count: 50 } },
    { id: 7, name: '🏆 Topic Champion', description: 'Completed 150 topics', icon: 'fa-trophy', color: 'from-yellow-500 to-orange-500', requirement: { type: 'topics', count: 150 } },
    { id: 8, name: '👑 Topic Legend', description: 'Completed 300 topics', icon: 'fa-crown', color: 'from-purple-500 to-pink-500', requirement: { type: 'topics', count: 300 } },
    { id: 9, name: '🎓 Course Novice', description: 'Completed 1 course', icon: 'fa-graduation-cap', color: 'from-green-500 to-teal-500', requirement: { type: 'courses', count: 1 } },
    { id: 10, name: '📜 Course Conqueror', description: 'Completed 3 courses', icon: 'fa-scroll', color: 'from-blue-500 to-cyan-500', requirement: { type: 'courses', count: 3 } },
    { id: 11, name: '🏅 Course Champion', description: 'Completed 5 courses', icon: 'fa-award', color: 'from-purple-500 to-pink-500', requirement: { type: 'courses', count: 5 } },
    { id: 12, name: '👔 Course Master', description: 'Completed 10 courses', icon: 'fa-user-graduate', color: 'from-indigo-500 to-purple-500', requirement: { type: 'courses', count: 10 } }
  ];

  const calculateBadges = useCallback((totalModulesCompleted, totalTopicsCompleted, totalCoursesCompleted) => {
    const earnedBadges = [];
    
    badgeDefinitions.forEach(badge => {
      let earned = false;
      if (badge.requirement.type === 'modules') {
        earned = totalModulesCompleted >= badge.requirement.count;
      } else if (badge.requirement.type === 'topics') {
        earned = totalTopicsCompleted >= badge.requirement.count;
      } else if (badge.requirement.type === 'courses') {
        earned = totalCoursesCompleted >= badge.requirement.count;
      }
      
      if (earned) {
        earnedBadges.push(badge);
      }
    });
    
    return earnedBadges;
  }, []);

  const getCourseTitle = useCallback((courseId) => {
    const course = allCourses.find(c => c.id === courseId);
    return course ? course.title : `Course ${courseId}`;
  }, [allCourses]);

  const loadRealProfileData = useCallback(() => {
    const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
    const userExamResults = examResults.filter(r => r.userId === user.id);
    
    const uniquePassedExams = new Map();
    userExamResults.forEach(exam => {
      if (exam.passed === true) {
        const existing = uniquePassedExams.get(exam.courseId);
        if (!existing || exam.percentage > existing.percentage) {
          uniquePassedExams.set(exam.courseId, exam);
        }
      }
    });
    
    const passedExams = Array.from(uniquePassedExams.values());
    
    const earnedCertificates = passedExams.map(exam => ({
      courseId: exam.courseId,
      courseTitle: getCourseTitle(exam.courseId),
      score: exam.score,
      total: exam.total,
      percentage: exam.percentage,
      date: new Date(exam.timestamp).toLocaleDateString(),
      certificateId: 'NEXUS-' + exam.timestamp.toString(36).toUpperCase()
    }));
    
    setCertificates(earnedCertificates);
    
    let totalModulesCompleted = 0;
    let totalTopicsCompleted = 0;
    let totalModules = 0;
    let totalTopics = 0;
    let allExamScores = [];
    let completedCourseCount = 0;
    
    const progressData = {};
    
    allCourses.forEach(course => {
      const completedModules = JSON.parse(localStorage.getItem(`course_${course.id}_completed_modules_${user.id}`) || '[]');
      const modulesCompletedCount = completedModules.length;
      const modulesProgress = (modulesCompletedCount / course.modules) * 100;
      
      const completedTopics = JSON.parse(localStorage.getItem(`course_${course.id}_completed_topics_${user.id}`) || '{}');
      const topicsCompletedCount = Object.keys(completedTopics).length;
      const topicsProgress = (topicsCompletedCount / course.totalTopics) * 100;
      
      const courseExam = uniquePassedExams.get(course.id);
      const hasCertificate = !!courseExam;
      
      if (hasCertificate) {
        completedCourseCount++;
      }
      
      if (courseExam) {
        allExamScores.push(courseExam.percentage);
      }
      
      progressData[course.id] = {
        modulesCompleted: modulesCompletedCount,
        modulesTotal: course.modules,
        modulesProgress: modulesProgress,
        topicsCompleted: topicsCompletedCount,
        topicsTotal: course.totalTopics,
        topicsProgress: topicsProgress,
        hasCertificate: hasCertificate,
        examScore: courseExam?.percentage || null,
        examScoreValue: courseExam?.score || null,
        examTotal: courseExam?.total || null
      };
      
      totalModulesCompleted += modulesCompletedCount;
      totalModules += course.modules;
      totalTopicsCompleted += topicsCompletedCount;
      totalTopics += course.totalTopics;
    });
    
    setCourseProgress(progressData);
    
    const avgScore = allExamScores.length > 0 
      ? allExamScores.reduce((sum, score) => sum + score, 0) / allExamScores.length 
      : 0;
    
    setStats({
      totalCertificates: earnedCertificates.length,
      averageScore: avgScore,
      totalModulesCompleted: totalModulesCompleted,
      totalModules: totalModules,
      totalTopicsCompleted: totalTopicsCompleted,
      totalTopics: totalTopics,
      overallProgress: (totalModulesCompleted / totalModules) * 100
    });
    
    const earnedBadges = calculateBadges(totalModulesCompleted, totalTopicsCompleted, completedCourseCount);
    setBadges(earnedBadges);
    
    setLoading(false);
  }, [user, allCourses, calculateBadges, getCourseTitle]);

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/');
      return;
    }
    loadRealProfileData();
  }, [user, navigate, loadRealProfileData]);

  const handleCourseClick = (courseId) => {
    navigate(`/course/${courseId}`);
  };

  const viewCertificateDetails = (cert) => {
    setSelectedCertificate(cert);
    setShowCertificateModal(true);
  };

  const downloadCertificatePDF = (cert) => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Certificate of Completion - ${cert.courseTitle}</title>
          <style>
            body {
              font-family: 'Georgia', serif;
              background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 40px;
            }
            .certificate {
              background: white;
              padding: 50px;
              text-align: center;
              border: 15px solid #d4af37;
              border-radius: 20px;
              max-width: 800px;
              margin: auto;
            }
            h1 { color: #8b5cf6; font-size: 42px; }
            .student-name { font-size: 32px; font-weight: bold; margin: 30px 0; }
            .score { font-size: 36px; color: #27ae60; margin: 20px 0; }
            .date { margin-top: 30px; color: #666; }
          </style>
        </head>
        <body>
          <div class="certificate">
            <h1>CERTIFICATE OF COMPLETION</h1>
            <p>This certificate is proudly presented to</p>
            <div class="student-name">${user.name}</div>
            <p>for successfully completing the course</p>
            <h3>${cert.courseTitle}</h3>
            <div class="score">Score: ${cert.score}/${cert.total} (${cert.percentage}%)</div>
            <div class="date">Date: ${cert.date}</div>
          </div>
          <script>window.onload = function() { window.print(); setTimeout(() => window.close(), 500); };</script>
        </body>
      </html>
    `;
    
    const win = window.open('', '_blank');
    win.document.write(htmlContent);
    win.document.close();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div style={{ color: 'var(--text-primary)' }}>Loading profile data...</div>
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
            <button onClick={() => navigate('/courses')} className="text-secondary hover:text-primary transition px-4 py-2 rounded-xl hover:bg-surface-hover">
              <i className="fas fa-book mr-2"></i> Courses
            </button>
            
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
            
            {/* Logout Button in Taskbar */}
            <button 
              onClick={handleLogout} 
              className="flex items-center gap-2 px-4 py-2 rounded-xl transition bg-red-500/20 hover:bg-red-500/30 text-red-400"
            >
              <i className="fas fa-sign-out-alt"></i>
              <span className="hidden md:inline">Logout</span>
            </button>
            
            <div className="relative">
              <button onClick={() => setShowProfile(!showProfile)} className="flex items-center gap-2 px-3 py-2 rounded-xl transition hover:bg-surface-hover" style={{ background: 'var(--bg-tertiary)' }}>
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <i className="fas fa-user text-white text-sm"></i>
                </div>
                <span className="text-sm hidden md:inline" style={{ color: 'var(--text-primary)' }}>{user?.name?.split(' ')[0]}</span>
                <i className="fas fa-chevron-down text-xs" style={{ color: 'var(--text-tertiary)' }}></i>
              </button>
            </div>
          </div>
        </div>
      </nav>
      
      {/* Profile Sidebar */}
      {showProfile && user && (
        <div className="fixed right-0 top-20 w-80 rounded-l-2xl shadow-2xl z-40 p-6 animate-slide-left" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-user text-white text-4xl"></i>
            </div>
            <h3 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{user.name}</h3>
            <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>{user.email}</p>
            <p className="text-purple-500 text-xs mt-1">Member since {new Date(user.createdAt).toLocaleDateString()}</p>
          </div>
          
          <div className="mt-6">
            <h4 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Achievements</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}><i className="fas fa-graduation-cap mr-2 text-purple-500"></i>Courses Completed</span>
                <span className="font-bold text-purple-500">{stats.totalCertificates}/{allCourses.length}</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${(stats.totalCertificates / allCourses.length) * 100}%` }}></div>
              </div>
            </div>
          </div>
          
          <button
            onClick={() => {
              setShowProfile(false);
              navigate('/profile');
            }}
            className="w-full mt-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold transition hover:scale-105"
          >
            View Full Profile
          </button>
          
          <button
            onClick={handleLogout}
            className="w-full mt-3 py-2 rounded-xl text-white font-semibold transition hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
          >
            <i className="fas fa-sign-out-alt mr-2"></i> Logout
          </button>
          
          <button
            onClick={() => setShowProfile(false)}
            className="w-full mt-3 py-2 rounded-xl text-sm transition" 
            style={{ color: 'var(--text-tertiary)', background: 'var(--bg-tertiary)' }}
          >
            Close
          </button>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>My Profile</h1>
          <button onClick={() => navigate('/courses')} className="px-4 py-2 rounded-xl transition" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
            <i className="fas fa-arrow-left mr-2"></i>Back to Courses
          </button>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Info Card */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl p-6 text-center sticky top-24" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="w-32 h-32 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl">
                <i className="fas fa-user text-white text-5xl"></i>
              </div>
              <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{user.name}</h2>
              <p className="text-sm break-all" style={{ color: 'var(--text-tertiary)' }}>{user.email}</p>
              <p className="text-purple-400 text-sm mt-2">🎓 Student</p>
              
              <div className="mt-6 p-4 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <div className="flex justify-between mb-2">
                  <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Overall Progress</span>
                  <span className="text-purple-400 font-bold">{Math.round(stats.overallProgress || 0)}%</span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
                  <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${stats.overallProgress || 0}%` }}></div>
                </div>
                <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>{stats.totalModulesCompleted} of {stats.totalModules} modules completed</p>
              </div>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="rounded-xl p-4 text-center" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-certificate text-2xl text-yellow-500 mb-2"></i>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{stats.totalCertificates}</p>
                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Certificates Earned</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-chart-line text-2xl text-green-500 mb-2"></i>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{stats.averageScore.toFixed(0)}%</p>
                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Average Score</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-check-circle text-2xl text-blue-500 mb-2"></i>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{stats.totalTopicsCompleted}</p>
                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Topics Completed</p>
              </div>
            </div>
            
            {/* Badges Section */}
            <div className="rounded-2xl p-6 mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                <i className="fas fa-award text-yellow-500 mr-2"></i> 
                Your Badges ({badges.length})
              </h3>
              {badges.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {badges.map((badge, idx) => (
                    <div 
                      key={idx}
                      className="p-3 rounded-xl text-center transition-all hover:scale-105"
                      style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
                    >
                      <div className={`w-12 h-12 mx-auto bg-gradient-to-r ${badge.color} rounded-full flex items-center justify-center mb-2 shadow-lg`}>
                        <i className={`fas ${badge.icon} text-white text-xl`}></i>
                      </div>
                      <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{badge.name}</h4>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>{badge.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8" style={{ color: 'var(--text-tertiary)' }}>
                  <i className="fas fa-medal text-4xl mb-2 opacity-50"></i>
                  <p>Complete more modules, topics, and courses to earn badges!</p>
                </div>
              )}
            </div>
            
            {/* Certificates Section */}
            {certificates.length > 0 && (
              <div className="rounded-2xl p-6 mb-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                  <i className="fas fa-certificate text-yellow-500 mr-2"></i> 
                  Your Certificates ({certificates.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {certificates.map((cert, idx) => (
                    <div 
                      key={idx}
                      className="p-4 rounded-xl cursor-pointer transition-all hover:scale-[1.02]"
                      style={{ background: 'var(--bg-tertiary)', borderLeft: '4px solid #d4af37' }}
                      onClick={() => viewCertificateDetails(cert)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <i className="fas fa-certificate text-yellow-500 text-xl"></i>
                          <h4 className="font-medium" style={{ color: 'var(--text-primary)' }}>{cert.courseTitle}</h4>
                        </div>
                        <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">
                          {cert.percentage}%
                        </span>
                      </div>
                      <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                        Score: {cert.score}/{cert.total} • Date: {cert.date}
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); viewCertificateDetails(cert); }}
                          className="text-xs px-3 py-1 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 transition"
                        >
                          <i className="fas fa-eye mr-1"></i> View
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); downloadCertificatePDF(cert); }}
                          className="text-xs px-3 py-1 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition"
                        >
                          <i className="fas fa-download mr-1"></i> Download
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Course Progress List */}
            <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>📚 Course Progress Details</h3>
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {allCourses.map(course => {
                  const progress = courseProgress[course.id];
                  if (!progress) return null;
                  
                  const isCertified = progress.hasCertificate;
                  const modulesProgress = Math.round(progress.modulesProgress);
                  const topicsProgress = Math.round(progress.topicsProgress);
                  
                  return (
                    <div 
                      key={course.id} 
                      className="p-4 rounded-xl cursor-pointer transition-all hover:scale-[1.02]"
                      style={{ background: 'var(--bg-tertiary)' }}
                      onClick={() => handleCourseClick(course.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 bg-gradient-to-r ${course.color} rounded-xl flex items-center justify-center`}>
                            <span className="text-white text-xl">{course.icon}</span>
                          </div>
                          <div>
                            <h4 className="font-medium" style={{ color: 'var(--text-primary)' }}>{course.title}</h4>
                            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                              {isCertified ? '✅ Certified' : `${progress.modulesCompleted}/${course.modules} Modules Completed`}
                            </p>
                          </div>
                        </div>
                        {isCertified && (
                          <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400">
                            <i className="fas fa-certificate mr-1"></i> Certificate
                          </span>
                        )}
                      </div>
                      
                      <div className="mt-2">
                        <div className="flex justify-between text-xs mb-1">
                          <span style={{ color: 'var(--text-tertiary)' }}>Modules Progress</span>
                          <span className={isCertified ? 'text-green-400' : 'text-purple-400'}>{modulesProgress}% ({progress.modulesCompleted}/{course.modules})</span>
                        </div>
                        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
                          <div className={`h-full rounded-full ${isCertified ? 'bg-green-500' : 'bg-gradient-to-r from-purple-500 to-pink-500'}`} style={{ width: `${modulesProgress}%` }}></div>
                        </div>
                      </div>
                      
                      <div className="mt-2">
                        <div className="flex justify-between text-xs mb-1">
                          <span style={{ color: 'var(--text-tertiary)' }}>Topics Progress</span>
                          <span className="text-blue-400">{topicsProgress}% ({progress.topicsCompleted}/{course.totalTopics})</span>
                        </div>
                        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: `${topicsProgress}%` }}></div>
                        </div>
                      </div>
                      
                      {isCertified && progress.examScore !== null && (
                        <div className="mt-2 p-2 rounded-lg bg-green-500/10 border border-green-500/30">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-green-400"><i className="fas fa-star mr-1"></i> Exam Score:</span>
                            <span className="text-sm font-bold text-green-400">{progress.examScoreValue}/{progress.examTotal} ({progress.examScore.toFixed(0)}%)</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {showCertificateModal && selectedCertificate && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="text-center border-2 border-dashed border-purple-300 p-6 rounded-xl">
              <i className="fas fa-certificate text-6xl text-yellow-500 mb-4"></i>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Certificate of Completion</h1>
              <p className="text-gray-600 mb-6">This certificate is proudly presented to</p>
              <h2 className="text-2xl font-bold text-purple-600 mb-4">{user?.name}</h2>
              <p className="text-gray-600 mb-4">for successfully completing the course</p>
              <h3 className="text-xl font-bold text-gray-800 mb-4">{selectedCertificate.courseTitle}</h3>
              <p className="text-gray-600 mb-4">with an outstanding score of</p>
              <p className="text-5xl font-bold text-green-600 mb-4">{selectedCertificate.score}/{selectedCertificate.total}</p>
              <p className="text-gray-500 mb-4">({selectedCertificate.percentage}%)</p>
              <p className="text-gray-500 mt-8">Date: {selectedCertificate.date}</p>
              <p className="text-gray-400 text-sm mt-2">Certificate ID: {selectedCertificate.certificateId}</p>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => downloadCertificatePDF(selectedCertificate)} className="flex-1 px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold">
                <i className="fas fa-download mr-2"></i>Download PDF
              </button>
              <button onClick={() => setShowCertificateModal(false)} className="flex-1 px-6 py-2 bg-gray-300 rounded-lg">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;