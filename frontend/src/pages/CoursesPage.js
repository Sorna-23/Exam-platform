import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';
import courseContentData from '../data/courseContentData';
import toast from 'react-hot-toast';

const CoursesPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [courses, setCourses] = useState([]);
  const [showProfile, setShowProfile] = useState(false);
  const [loading, setLoading] = useState(true);

  // Get default title based on course ID (for default courses 1-20)
  const getDefaultTitle = (id) => {
    const titles = {
      1: 'Web Development Fundamentals',
      2: 'JavaScript Essentials',
      3: 'React.js Mastery',
      4: 'Node.js Development',
      5: 'Python Programming',
      6: 'MongoDB Database',
      7: 'Express.js Framework',
      8: 'RESTful APIs',
      9: 'Full Stack Project',
      10: 'Java Programming',
      11: 'C Programming',
      12: 'Artificial Intelligence',
      13: 'Machine Learning',
      14: 'Cyber Security',
      15: 'Cloud Computing',
      16: 'Software Testing',
      17: 'Mobile App Development',
      18: 'UI/UX Design',
      19: 'DevOps Engineering',
      20: 'Full Stack Mastery'
    };
    return titles[id] || `Course ${id}`;
  };
  
  // Get default icon based on course ID
  const getDefaultIcon = (id) => {
    const icons = {
      1: '🌐', 2: '📜', 3: '⚛️', 4: '🟢', 5: '🐍',
      6: '🍃', 7: '⚡', 8: '🔌', 9: '🏗️', 10: '☕',
      11: '🔵', 12: '🤖', 13: '📈', 14: '🔒', 15: '☁️',
      16: '🧪', 17: '📱', 18: '🎨', 19: '🚀', 20: '🏆'
    };
    return icons[id] || '📚';
  };
  
  // Get default color based on course ID
  const getDefaultColor = (id) => {
    const colors = {
      1: 'from-blue-500 to-cyan-500',
      2: 'from-yellow-500 to-orange-500',
      3: 'from-cyan-500 to-blue-500',
      4: 'from-green-500 to-emerald-500',
      5: 'from-blue-600 to-indigo-500',
      6: 'from-green-600 to-teal-500',
      7: 'from-purple-500 to-pink-500',
      8: 'from-blue-500 to-purple-500',
      9: 'from-orange-500 to-red-500',
      10: 'from-red-600 to-orange-500',
      11: 'from-blue-500 to-purple-500',
      12: 'from-purple-600 to-pink-600',
      13: 'from-blue-500 to-green-500',
      14: 'from-red-600 to-red-800',
      15: 'from-sky-500 to-blue-600',
      16: 'from-emerald-500 to-teal-500',
      17: 'from-green-500 to-blue-500',
      18: 'from-pink-500 to-purple-500',
      19: 'from-orange-500 to-yellow-500',
      20: 'from-purple-500 to-pink-500'
    };
    return colors[id] || 'from-purple-500 to-pink-500';
  };

  // Get course from static data (for courses 1-20)
  const getStaticCourse = (id) => {
    const course = courseContentData[id];
    if (course) {
      return {
        id: id,
        title: course.title,
        category: course.category || 'Programming',
        level: course.level || 'Intermediate',
        duration: course.duration || '40 hours',
        students: 1000 + (id * 500),
        color: course.color || getDefaultColor(id),
        emoji: course.icon || getDefaultIcon(id),
        description: course.description || ''
      };
    }
    return null;
  };

  // Load all courses (default + custom)
  const loadCourses = () => {
    setLoading(true);
    
    const coursesList = [];
    
    // Load default courses 1-20 from courseContentData
    for (let i = 1; i <= 20; i++) {
      const staticCourse = getStaticCourse(i);
      if (staticCourse) {
        coursesList.push(staticCourse);
      } else {
        // Fallback for missing courses
        coursesList.push({
          id: i,
          title: getDefaultTitle(i),
          category: 'Programming',
          level: 'Intermediate',
          duration: '40 hours',
          students: 1000,
          color: getDefaultColor(i),
          emoji: getDefaultIcon(i),
          description: `Course ${i} description`
        });
      }
    }
    
    // Load custom courses from localStorage (courses added by admin)
    const customCoursesData = localStorage.getItem('custom_courses');
    if (customCoursesData) {
      try {
        const customCourses = JSON.parse(customCoursesData);
        console.log('Loading custom courses:', customCourses);
        customCourses.forEach(course => {
          coursesList.push({
            id: course.id,
            title: course.title,
            category: course.category || 'Custom Course',
            level: course.level || 'Intermediate',
            duration: course.duration || '40 hours',
            students: course.students || 500,
            color: course.color || 'from-purple-500 to-pink-500',
            emoji: course.icon || '📚',
            description: course.description || 'Custom course added by admin',
            isCustom: true
          });
        });
      } catch (e) {
        console.error('Error parsing custom courses:', e);
      }
    }
    
    // Also check admin_courses_data for updated existing courses
    const adminCoursesData = localStorage.getItem('admin_courses_data');
    if (adminCoursesData) {
      try {
        const adminCourses = JSON.parse(adminCoursesData);
        // Update existing courses with admin data
        Object.values(adminCourses).forEach(adminCourse => {
          const existingIndex = coursesList.findIndex(c => c.id === adminCourse.id);
          if (existingIndex !== -1) {
            coursesList[existingIndex] = {
              ...coursesList[existingIndex],
              title: adminCourse.title,
              category: adminCourse.category || coursesList[existingIndex].category,
              level: adminCourse.level || coursesList[existingIndex].level,
              duration: adminCourse.duration || coursesList[existingIndex].duration,
              color: adminCourse.color || coursesList[existingIndex].color,
              emoji: adminCourse.icon || coursesList[existingIndex].emoji,
              description: adminCourse.description || coursesList[existingIndex].description
            };
          } else if (adminCourse.id > 20 && !coursesList.find(c => c.id === adminCourse.id)) {
            // Add new courses from admin_courses_data that are not in custom_courses
            coursesList.push({
              id: adminCourse.id,
              title: adminCourse.title,
              category: adminCourse.category || 'Custom Course',
              level: adminCourse.level || 'Intermediate',
              duration: adminCourse.duration || '40 hours',
              students: 500,
              color: adminCourse.color || 'from-purple-500 to-pink-500',
              emoji: adminCourse.icon || '📚',
              description: adminCourse.description || 'Course added by admin',
              isCustom: true
            });
          }
        });
      } catch (e) {
        console.error('Error parsing admin courses:', e);
      }
    }
    
    // Sort courses by ID
    coursesList.sort((a, b) => a.id - b.id);
    
    console.log('Total courses loaded:', coursesList.length);
    setCourses(coursesList);
    setLoading(false);
  };

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/');
      return;
    }
    loadCourses();
  }, [user, navigate]);

  // Listen for admin updates (when new courses are added)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'custom_courses' || e.key === 'admin_courses_data') {
        console.log('Course data changed, reloading...');
        toast.info('Course list has been updated. Refreshing...', { duration: 3000 });
        loadCourses();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get course progress
  const getCourseProgress = (courseId) => {
    const completedModules = JSON.parse(localStorage.getItem(`course_${courseId}_completed_modules_${user?.id}`) || '[]');
    const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
    const examPassed = examResults.some(r => r.userId === user?.id && r.courseId === courseId && r.passed === true);
    
    if (examPassed) return 100;
    
    // Get total modules from course data
    const course = courses.find(c => c.id === courseId);
    const totalModules = 10; // Default, will be updated when course data is loaded
    return (completedModules.length / totalModules) * 100;
  };

  // Check if course is completed
  const isCourseCompleted = (courseId) => {
    const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
    return examResults.some(r => r.userId === user?.id && r.courseId === courseId && r.passed === true);
  };

  const totalCourses = courses.length;
  const completedCoursesCount = courses.filter(c => isCourseCompleted(c.id)).length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p style={{ color: 'var(--text-primary)' }}>Loading courses...</p>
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
            <button onClick={() => navigate('/courses')} className="text-secondary hover:text-primary transition px-4 py-2 rounded-xl hover:bg-surface-hover">
              <i className="fas fa-book mr-2"></i> Courses
            </button>
            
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
                <span className="font-bold text-purple-500">{completedCoursesCount}/{totalCourses}</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${(completedCoursesCount / totalCourses) * 100}%` }}></div>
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
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Explore Courses</h1>
            <p className="mt-1" style={{ color: 'var(--text-tertiary)' }}>Choose your interest and start learning</p>
          </div>
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }}></i>
            <input
              type="text"
              placeholder="Search courses..."
              className="pl-10 pr-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 w-64"
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCourses.map(course => {
            const progress = getCourseProgress(course.id);
            const isCompleted = isCourseCompleted(course.id);
            
            return (
              <motion.div
                key={course.id}
                whileHover={{ scale: 1.05 }}
                className="glass-card cursor-pointer transition-all duration-300 overflow-hidden"
                onClick={() => navigate(`/course/${course.id}`)}
                style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-12 h-12 bg-gradient-to-r ${course.color} rounded-xl flex items-center justify-center shadow-lg`}>
                      <span className="text-white text-2xl">{course.emoji}</span>
                    </div>
                    {course.isCustom && (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-400">
                        <i className="fas fa-plus-circle mr-1 text-xs"></i> Custom
                      </span>
                    )}
                    {isCompleted ? (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400">
                        <i className="fas fa-check-circle mr-1 text-xs"></i> Completed
                      </span>
                    ) : progress > 0 ? (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-500/20 text-yellow-400">
                        <i className="fas fa-play-circle mr-1 text-xs"></i> In Progress
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400">
                        <i className="fas fa-star mr-1 text-xs"></i> New
                      </span>
                    )}
                  </div>
                  
                  <h3 className="font-bold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>{course.title}</h3>
                  <p className="text-sm mb-3" style={{ color: 'var(--text-tertiary)' }}>{course.category} • {course.level}</p>
                  
                  <div className="flex items-center justify-between text-xs mb-3" style={{ color: 'var(--text-tertiary)' }}>
                    <span><i className="fas fa-clock mr-1"></i>{course.duration}</span>
                    <span><i className="fas fa-users mr-1"></i>{course.students.toLocaleString()} students</span>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span style={{ color: 'var(--text-tertiary)' }}>Progress</span>
                      <span className={isCompleted ? 'text-green-400' : 'text-purple-400'}>{Math.round(progress)}%</span>
                    </div>
                    <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                      <div className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : `bg-gradient-to-r ${course.color}`}`} style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>
                  
                  {isCompleted && (
                    <div className="mt-3 text-center">
                      <span className="text-green-400 text-xs"><i className="fas fa-certificate mr-1"></i> Certificate Earned</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
        
        {filteredCourses.length === 0 && (
          <div className="text-center py-20" style={{ color: 'var(--text-tertiary)' }}>
            <i className="fas fa-search text-6xl mb-4"></i>
            <p>No courses found. Try a different search term.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoursesPage;