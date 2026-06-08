import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';
import courseContentData from '../data/courseContentData';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalExams: 0,
    avgScore: 0,
    totalViolations: 0,
    totalCourses: 20,
    activeUsers: 0
  });
  const [recentResults, setRecentResults] = useState([]);
  const [loginActivity, setLoginActivity] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showEditCourseModal, setShowEditCourseModal] = useState(false);
  const [showAddModuleModal, setShowAddModuleModal] = useState(false);
  const [showEditModuleModal, setShowEditModuleModal] = useState(false);
  const [showAddTopicModal, setShowAddTopicModal] = useState(false);
  const [showEditTopicModal, setShowEditTopicModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [showCourseResetModal, setShowCourseResetModal] = useState(false);
  const [selectedViolations, setSelectedViolations] = useState([]);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCourse, setExpandedCourse] = useState(null);
  const [expandedModule, setExpandedModule] = useState(null);
  
  const [newCourse, setNewCourse] = useState({
    id: null,
    title: '',
    icon: '📚',
    color: 'from-purple-500 to-pink-500',
    description: '',
    duration: '40 hours',
    level: 'Beginner',
    modules: [],
    category: 'Programming',
    skills: [],
    whatYouWillLearn: []
  });

  const [newModule, setNewModule] = useState({
    id: null,
    title: '',
    topics: []
  });

  const [newTopic, setNewTopic] = useState({
    name: '',
    definition: '',
    example: ''
  });

  // Initialize courses from courseContentData
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    loadData();
    loadLoginActivity();
  }, [user, navigate]);

  // Listen for storage events
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'exam_results' || e.key === 'registered_users' || e.key?.startsWith('course_')) {
        loadData();
        loadLoginActivity();
      }
    };
    
    const handleResetEvent = () => {
      loadData();
      loadLoginActivity();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('courseProgressReset', handleResetEvent);
    window.addEventListener('allProgressReset', handleResetEvent);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('courseProgressReset', handleResetEvent);
      window.removeEventListener('allProgressReset', handleResetEvent);
    };
  }, [courses]);

  const loadLoginActivity = () => {
    const loginLogs = JSON.parse(localStorage.getItem('login_activity') || '[]');
    setLoginActivity(loginLogs.slice(-20).reverse());
  };

  const loadData = () => {
    loadCoursesData();
    setTimeout(() => {
      loadStatsData();
      loadStudentsData();
    }, 100);
  };

  const loadStatsData = () => {
    const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const students = users.filter(u => u.role === 'student');
    const results = JSON.parse(localStorage.getItem('exam_results') || '[]');
    
    const avgScore = results.length 
      ? (results.reduce((a, b) => a + b.percentage, 0) / results.length).toFixed(1)
      : 0;
    const totalViolations = results.reduce((a, b) => a + (b.warnings || 0), 0);
    
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    const activeUsers = students.filter(s => {
      const lastLogin = s.lastLogin || s.createdAt;
      return new Date(lastLogin).getTime() > sevenDaysAgo;
    }).length;
    
    setStats({
      totalStudents: students.length,
      totalExams: results.length,
      avgScore: avgScore,
      totalViolations: totalViolations,
      totalCourses: courses.length || 20,
      activeUsers: activeUsers
    });
    setRecentResults(results.slice(-10).reverse());
  };

  const loadStudentsData = () => {
    const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const studentsList = users.filter(u => u.role === 'student').map(s => ({
      ...s,
      courseProgress: calculateStudentProgress(s.id),
      lastLogin: s.lastLogin || s.createdAt,
      examCount: getExamCount(s.id),
      avgScore: getStudentAvgScore(s.id),
      violationDetails: getViolationDetails(s.id),
      totalViolations: getTotalViolations(s.id),
      courseWiseProgress: getCourseWiseProgress(s.id),
      lastProgressUpdate: s.lastProgressUpdate || Date.now()
    }));
    setStudents(studentsList);
  };

  const calculateStudentProgress = (userId) => {
    let totalProgress = 0;
    let courseCount = 0;
    
    for (let i = 1; i <= courses.length; i++) {
      const course = courses.find(c => c.id === i);
      if (!course) continue;
      
      const completedModules = JSON.parse(localStorage.getItem(`course_${i}_completed_modules_${userId}`) || '[]');
      const totalModules = course.modules?.length || 10;
      if (completedModules.length > 0) {
        totalProgress += (completedModules.length / totalModules) * 100;
        courseCount++;
      }
    }
    
    if (courseCount === 0) return 0;
    return totalProgress / courseCount;
  };

  const getCourseWiseProgress = (userId) => {
    const courseProgress = [];
    for (let i = 1; i <= courses.length; i++) {
      const course = courses.find(c => c.id === i);
      if (!course) continue;
      
      const completedModules = JSON.parse(localStorage.getItem(`course_${i}_completed_modules_${userId}`) || '[]');
      const completedTopics = JSON.parse(localStorage.getItem(`course_${i}_completed_topics_${userId}`) || '{}');
      const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
      const examPassed = examResults.some(r => r.userId === userId && r.courseId === i && r.passed === true);
      const examScore = examResults.find(r => r.userId === userId && r.courseId === i)?.percentage || 0;
      
      const totalModules = course.modules?.length || 10;
      const totalTopics = (course.modules?.length || 10) * 3;
      
      courseProgress.push({
        courseId: i,
        courseTitle: course.title,
        modulesCompleted: completedModules.length,
        totalModules: totalModules,
        modulesProgress: (completedModules.length / totalModules) * 100,
        topicsCompleted: Object.keys(completedTopics).length,
        totalTopics: totalTopics,
        topicsProgress: (Object.keys(completedTopics).length / totalTopics) * 100,
        examPassed: examPassed,
        examScore: examScore
      });
    }
    return courseProgress;
  };

  const getExamCount = (userId) => {
    const results = JSON.parse(localStorage.getItem('exam_results') || '[]');
    return results.filter(r => r.userId === userId).length;
  };

  const getStudentAvgScore = (userId) => {
    const results = JSON.parse(localStorage.getItem('exam_results') || '[]');
    const userResults = results.filter(r => r.userId === userId);
    if (userResults.length === 0) return 0;
    return userResults.reduce((sum, r) => sum + r.percentage, 0) / userResults.length;
  };

  const getViolationDetails = (userId) => {
    const results = JSON.parse(localStorage.getItem('exam_results') || '[]');
    const userResults = results.filter(r => r.userId === userId);
    return userResults.map(r => {
      const course = courses.find(c => c.id === r.courseId);
      return {
        examId: r.timestamp,
        courseId: r.courseId,
        courseName: course?.title || `Course ${r.courseId}`,
        warnings: r.warnings || 0,
        date: new Date(r.timestamp).toLocaleDateString(),
        score: r.score,
        total: r.total,
        passed: r.passed,
        violationReasons: r.violationReasons || []
      };
    }).filter(v => v.warnings > 0);
  };

  const getTotalViolations = (userId) => {
    const results = JSON.parse(localStorage.getItem('exam_results') || '[]');
    return results.filter(r => r.userId === userId).reduce((sum, r) => sum + (r.warnings || 0), 0);
  };

  const loadCoursesData = () => {
    const coursesList = [];
    const customCourses = JSON.parse(localStorage.getItem('custom_courses') || '[]');
    
    for (let i = 1; i <= 20; i++) {
      const customCourse = customCourses.find(c => c.id === i);
      if (customCourse) {
        coursesList.push(customCourse);
      } else {
        const course = courseContentData[i];
        if (course) {
          coursesList.push({
            id: i,
            title: course.title,
            icon: course.icon,
            color: course.color,
            modules: course.modules || [],
            description: course.description || `Course ${i} description`,
            duration: '40 hours',
            level: 'Intermediate',
            category: course.category || 'Programming'
          });
        } else {
          coursesList.push({
            id: i,
            title: `Course ${i}`,
            icon: ['🌐', '📜', '⚛️', '🟢', '🐍', '🍃', '⚡', '🔌', '🏗️', '☕', '🔵', '🤖', '📈', '🔒', '☁️', '🧪', '📱', '🎨', '🚀', '🏆'][i-1],
            color: 'from-purple-500 to-pink-500',
            modules: [],
            description: `This is Course ${i}`,
            duration: '40 hours',
            level: 'Intermediate',
            category: 'General'
          });
        }
      }
    }
    
    customCourses.forEach(course => {
      if (course.id > 20 && !coursesList.find(c => c.id === course.id)) {
        coursesList.push(course);
      }
    });
    
    setCourses(coursesList);
    updateStudentCourseData(coursesList);
  };
  
  const updateStudentCourseData = (updatedCourses) => {
    const courseDataObject = {};
    updatedCourses.forEach(course => {
      courseDataObject[course.id] = {
        title: course.title,
        icon: course.icon,
        color: course.color,
        modules: course.modules || []
      };
    });
    localStorage.setItem('admin_courses_data', JSON.stringify(courseDataObject));
    window.dispatchEvent(new Event('storage'));
  };

  const saveCoursesToLocalStorage = (updatedCourses) => {
    const customCourses = updatedCourses.filter(c => c.id > 20 || c.isCustom);
    localStorage.setItem('custom_courses', JSON.stringify(customCourses));
    setCourses(updatedCourses);
    updateStudentCourseData(updatedCourses);
    loadStatsData();
    loadStudentsData();
    toast.success('Changes saved and synced with student data!');
  };

  const showConfirmation = (message, onConfirm) => {
    setConfirmMessage(message);
    setConfirmAction(() => onConfirm);
    setShowConfirmModal(true);
  };

  // Reset individual course
  const handleResetIndividualCourse = (studentId, studentName, courseId, courseTitle) => {
    showConfirmation(`Reset progress for "${studentName}" in "${courseTitle}"?`, () => {
      localStorage.removeItem(`course_${courseId}_completed_modules_${studentId}`);
      localStorage.removeItem(`course_${courseId}_completed_topics_${studentId}`);
      localStorage.removeItem(`course_${courseId}_quiz_answers_${studentId}`);
      localStorage.removeItem(`course_${courseId}_quiz_score_${studentId}`);
      localStorage.removeItem(`course_${courseId}_quiz_completed_${studentId}`);
      
      const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
      const filtered = examResults.filter(r => !(r.userId === studentId && r.courseId === courseId));
      localStorage.setItem('exam_results', JSON.stringify(filtered));
      
      const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
      const updatedUsers = users.map(u => {
        if (u.id === studentId) {
          return { ...u, lastProgressUpdate: Date.now() };
        }
        return u;
      });
      localStorage.setItem('registered_users', JSON.stringify(updatedUsers));
      
      // Force immediate state update
      setStudents(prevStudents => 
        prevStudents.map(student => {
          if (student.id === studentId) {
            const updatedCourseWiseProgress = student.courseWiseProgress.map(cp => {
              if (cp.courseId === courseId) {
                return {
                  ...cp,
                  modulesCompleted: 0,
                  modulesProgress: 0,
                  topicsCompleted: 0,
                  topicsProgress: 0,
                  examPassed: false,
                  examScore: 0
                };
              }
              return cp;
            });
            
            const totalModulesProgress = updatedCourseWiseProgress.reduce((sum, cp) => sum + cp.modulesProgress, 0);
            const newTotalProgress = totalModulesProgress / updatedCourseWiseProgress.length;
            const examCount = updatedCourseWiseProgress.filter(cp => cp.examPassed).length;
            const avgScore = updatedCourseWiseProgress.reduce((sum, cp) => sum + cp.examScore, 0) / updatedCourseWiseProgress.length;
            
            return {
              ...student,
              courseProgress: newTotalProgress,
              courseWiseProgress: updatedCourseWiseProgress,
              examCount: examCount,
              avgScore: avgScore || 0,
              totalViolations: 0,
              violationDetails: []
            };
          }
          return student;
        })
      );
      
      window.dispatchEvent(new Event('storage'));
      loadStatsData();
      
      toast.success(`Progress reset for "${studentName}" in "${courseTitle}"`);
      setShowConfirmModal(false);
      setShowCourseResetModal(false);
    });
  };

  // Reset all courses for a student
  const handleResetStudentProgress = (studentId, studentName) => {
    showConfirmation(`Reset ALL progress for "${studentName}"?`, () => {
      for (let i = 1; i <= courses.length; i++) {
        localStorage.removeItem(`course_${i}_completed_modules_${studentId}`);
        localStorage.removeItem(`course_${i}_completed_topics_${studentId}`);
        localStorage.removeItem(`course_${i}_quiz_answers_${studentId}`);
        localStorage.removeItem(`course_${i}_quiz_score_${studentId}`);
        localStorage.removeItem(`course_${i}_quiz_completed_${studentId}`);
      }
      
      const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
      const filtered = examResults.filter(r => r.userId !== studentId);
      localStorage.setItem('exam_results', JSON.stringify(filtered));
      
      setStudents(prevStudents => 
        prevStudents.map(student => {
          if (student.id === studentId) {
            const resetCourseWiseProgress = student.courseWiseProgress.map(cp => ({
              ...cp,
              modulesCompleted: 0,
              modulesProgress: 0,
              topicsCompleted: 0,
              topicsProgress: 0,
              examPassed: false,
              examScore: 0
            }));
            
            return {
              ...student,
              courseProgress: 0,
              courseWiseProgress: resetCourseWiseProgress,
              examCount: 0,
              avgScore: 0,
              totalViolations: 0,
              violationDetails: []
            };
          }
          return student;
        })
      );
      
      window.dispatchEvent(new Event('storage'));
      loadStatsData();
      
      toast.success(`All progress reset for "${studentName}"`);
      setShowConfirmModal(false);
    });
  };

  const handleRemoveStudent = (studentId, studentName) => {
    showConfirmation(`Remove student "${studentName}"?`, () => {
      const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
      const filtered = users.filter(u => u.id !== studentId);
      localStorage.setItem('registered_users', JSON.stringify(filtered));
      
      const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
      const filteredResults = examResults.filter(r => r.userId !== studentId);
      localStorage.setItem('exam_results', JSON.stringify(filteredResults));
      
      for (let i = 1; i <= courses.length; i++) {
        localStorage.removeItem(`course_${i}_completed_modules_${studentId}`);
        localStorage.removeItem(`course_${i}_completed_topics_${studentId}`);
      }
      
      toast.success(`Student "${studentName}" removed`);
      loadStudentsData();
      loadStatsData();
      setShowConfirmModal(false);
    });
  };

  const handleResetAllExamData = () => {
    showConfirmation(`Reset ALL exam data?`, () => {
      localStorage.setItem('exam_results', JSON.stringify([]));
      toast.success('All exam data reset');
      loadStatsData();
      loadStudentsData();
      setShowConfirmModal(false);
    });
  };

  const handleDeleteExamResult = (resultId, studentName) => {
    showConfirmation(`Delete exam result for "${studentName}"?`, () => {
      const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
      const filtered = examResults.filter(r => r.timestamp !== resultId);
      localStorage.setItem('exam_results', JSON.stringify(filtered));
      toast.success('Exam result deleted');
      loadStatsData();
      loadStudentsData();
      setShowConfirmModal(false);
    });
  };

  const handleDeleteLoginActivity = (activityId) => {
    showConfirmation(`Delete this login activity record?`, () => {
      const loginLogs = JSON.parse(localStorage.getItem('login_activity') || '[]');
      const filtered = loginLogs.filter(l => l.id !== activityId);
      localStorage.setItem('login_activity', JSON.stringify(filtered));
      setLoginActivity(filtered.slice(0, 20));
      toast.success('Activity record deleted');
      setShowConfirmModal(false);
    });
  };

  const viewViolationDetails = (student) => {
    setSelectedStudent(student);
    setSelectedViolations(student.violationDetails || []);
    setShowViolationModal(true);
  };

  const viewCourseResetOptions = (student) => {
    setSelectedStudent(student);
    setShowCourseResetModal(true);
  };

  const filteredStudents = students.filter(s =>
    s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCourses = courses.filter(c =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleCourseExpand = (courseId) => {
    setExpandedCourse(expandedCourse === courseId ? null : courseId);
  };

  const toggleModuleExpand = (moduleId) => {
    setExpandedModule(expandedModule === moduleId ? null : moduleId);
  };

  // Course CRUD Operations
  const handleAddCourse = () => {
    if (!newCourse.title) {
      toast.error('Please enter course title');
      return;
    }

    const newId = Math.max(...courses.map(c => c.id), 0) + 1;
    const courseToAdd = {
      ...newCourse,
      id: newId,
      isCustom: true,
      modules: newCourse.modules || []
    };

    const updatedCourses = [...courses, courseToAdd];
    saveCoursesToLocalStorage(updatedCourses);
    
    toast.success(`Course "${newCourse.title}" added`);
    setShowAddCourseModal(false);
    setNewCourse({
      id: null,
      title: '',
      icon: '📚',
      color: 'from-purple-500 to-pink-500',
      description: '',
      duration: '40 hours',
      level: 'Beginner',
      modules: [],
      category: 'Programming',
      skills: [],
      whatYouWillLearn: []
    });
  };

  const handleEditCourse = () => {
    if (!selectedCourse) return;
    
    const updatedCourses = courses.map(c => 
      c.id === selectedCourse.id ? selectedCourse : c
    );
    saveCoursesToLocalStorage(updatedCourses);
    
    toast.success(`Course "${selectedCourse.title}" updated`);
    setShowEditCourseModal(false);
    setSelectedCourse(null);
  };

  const handleDeleteCourse = (courseId, courseTitle) => {
    showConfirmation(`Delete course "${courseTitle}"?`, () => {
      const updatedCourses = courses.filter(c => c.id !== courseId);
      saveCoursesToLocalStorage(updatedCourses);
      
      const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
      users.forEach(student => {
        localStorage.removeItem(`course_${courseId}_completed_modules_${student.id}`);
        localStorage.removeItem(`course_${courseId}_completed_topics_${student.id}`);
      });
      
      const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
      const filteredResults = examResults.filter(r => r.courseId !== courseId);
      localStorage.setItem('exam_results', JSON.stringify(filteredResults));
      
      toast.success('Course deleted');
      setShowConfirmModal(false);
    });
  };

  const handleAddModule = () => {
    if (!newModule.title || !selectedCourse) {
      toast.error('Please enter module title');
      return;
    }

    const newModuleId = (selectedCourse.modules?.length || 0) + 1;
    const moduleToAdd = {
      id: newModuleId,
      title: newModule.title,
      topics: newModule.topics || []
    };

    const updatedCourse = {
      ...selectedCourse,
      modules: [...(selectedCourse.modules || []), moduleToAdd]
    };

    const updatedCourses = courses.map(c => 
      c.id === selectedCourse.id ? updatedCourse : c
    );
    saveCoursesToLocalStorage(updatedCourses);
    
    toast.success(`Module "${newModule.title}" added`);
    setShowAddModuleModal(false);
    setNewModule({ id: null, title: '', topics: [] });
    setSelectedCourse(updatedCourse);
  };

  const handleEditModule = () => {
    if (!selectedModule || !selectedCourse) return;

    const updatedModules = selectedCourse.modules.map(m =>
      m.id === selectedModule.id ? selectedModule : m
    );

    const updatedCourse = {
      ...selectedCourse,
      modules: updatedModules
    };

    const updatedCourses = courses.map(c => 
      c.id === selectedCourse.id ? updatedCourse : c
    );
    saveCoursesToLocalStorage(updatedCourses);
    
    toast.success(`Module "${selectedModule.title}" updated`);
    setShowEditModuleModal(false);
    setSelectedModule(null);
    setSelectedCourse(updatedCourse);
  };

  const handleDeleteModule = (course, moduleId, moduleTitle) => {
    showConfirmation(`Delete module "${moduleTitle}"?`, () => {
      const updatedModules = course.modules.filter(m => m.id !== moduleId);
      const updatedCourse = { ...course, modules: updatedModules };
      const updatedCourses = courses.map(c => c.id === course.id ? updatedCourse : c);
      saveCoursesToLocalStorage(updatedCourses);
      setSelectedCourse(updatedCourse);
      toast.success('Module deleted');
      setShowConfirmModal(false);
    });
  };

  const handleAddTopic = () => {
    if (!newTopic.name || !selectedModule || !selectedCourse) {
      toast.error('Please enter topic name');
      return;
    }

    const newTopicId = (selectedModule.topics?.length || 0) + 1;
    const topicToAdd = {
      id: newTopicId,
      name: newTopic.name,
      definition: newTopic.definition || `Definition for ${newTopic.name}`,
      example: newTopic.example || `// Example for ${newTopic.name}`
    };

    const updatedModule = {
      ...selectedModule,
      topics: [...(selectedModule.topics || []), topicToAdd]
    };

    const updatedModules = selectedCourse.modules.map(m =>
      m.id === selectedModule.id ? updatedModule : m
    );

    const updatedCourse = {
      ...selectedCourse,
      modules: updatedModules
    };

    const updatedCourses = courses.map(c => 
      c.id === selectedCourse.id ? updatedCourse : c
    );
    saveCoursesToLocalStorage(updatedCourses);
    
    toast.success(`Topic "${newTopic.name}" added`);
    setShowAddTopicModal(false);
    setNewTopic({ name: '', definition: '', example: '' });
    setSelectedCourse(updatedCourse);
    setSelectedModule(updatedModule);
  };

  const handleEditTopic = () => {
    if (!selectedTopic || !selectedModule || !selectedCourse) return;

    const updatedTopics = selectedModule.topics.map(t =>
      t.id === selectedTopic.id ? selectedTopic : t
    );

    const updatedModule = {
      ...selectedModule,
      topics: updatedTopics
    };

    const updatedModules = selectedCourse.modules.map(m =>
      m.id === selectedModule.id ? updatedModule : m
    );

    const updatedCourse = {
      ...selectedCourse,
      modules: updatedModules
    };

    const updatedCourses = courses.map(c => 
      c.id === selectedCourse.id ? updatedCourse : c
    );
    saveCoursesToLocalStorage(updatedCourses);
    
    toast.success(`Topic "${selectedTopic.name}" updated`);
    setShowEditTopicModal(false);
    setSelectedTopic(null);
    setSelectedCourse(updatedCourse);
    setSelectedModule(updatedModule);
  };

  const handleDeleteTopic = (course, module, topicId, topicName) => {
    showConfirmation(`Delete topic "${topicName}"?`, () => {
      const updatedTopics = module.topics.filter(t => t.id !== topicId);
      const updatedModule = { ...module, topics: updatedTopics };
      const updatedModules = course.modules.map(m => m.id === module.id ? updatedModule : m);
      const updatedCourse = { ...course, modules: updatedModules };
      const updatedCourses = courses.map(c => c.id === course.id ? updatedCourse : c);
      saveCoursesToLocalStorage(updatedCourses);
      setSelectedCourse(updatedCourse);
      toast.success('Topic deleted');
      setShowConfirmModal(false);
    });
  };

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
            <span className="text-sm ml-2 px-2 py-1 rounded-full bg-purple-500/20 text-purple-400">Admin</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={toggleTheme} className="relative w-10 h-10 rounded-full overflow-hidden transition-all duration-300 hover:scale-110" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
              <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? 'rotate-0' : 'rotate-180'}`}>
                {isDark ? <i className="fas fa-moon text-yellow-400 text-lg"></i> : <i className="fas fa-sun text-orange-500 text-lg"></i>}
              </div>
              <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? '-rotate-180' : 'rotate-0'}`}>
                {isDark ? <i className="fas fa-sun text-orange-500 text-lg"></i> : <i className="fas fa-moon text-yellow-400 text-lg"></i>}
              </div>
            </button>
            
            <button onClick={logout} className="flex items-center gap-2 px-4 py-2 rounded-xl transition bg-red-500/20 hover:bg-red-500/30 text-red-400">
              <i className="fas fa-sign-out-alt"></i>
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>Admin Dashboard</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Manage users, courses, modules, topics, and exam results</p>
          </div>
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }}></i>
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 w-64"
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 border-b mb-6" style={{ borderColor: 'var(--border)' }}>
          {['overview', 'students', 'courses', 'exam-results', 'login-activity'].map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`pb-3 px-2 font-medium transition capitalize ${selectedTab === tab ? 'border-b-2 border-purple-500 text-purple-500' : ''}`}
              style={{ color: selectedTab === tab ? 'var(--gradient-start)' : 'var(--text-secondary)' }}
            >
              {tab === 'overview' && <i className="fas fa-chart-line mr-2"></i>}
              {tab === 'students' && <i className="fas fa-users mr-2"></i>}
              {tab === 'courses' && <i className="fas fa-book mr-2"></i>}
              {tab === 'exam-results' && <i className="fas fa-file-alt mr-2"></i>}
              {tab === 'login-activity' && <i className="fas fa-history mr-2"></i>}
              {tab.replace('-', ' ')}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {selectedTab === 'overview' && (
          <>
            <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
              <div className="rounded-xl p-4 text-center" style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)', color: 'white' }}>
                <i className="fas fa-users text-2xl mb-2"></i>
                <p className="text-2xl font-bold">{stats.totalStudents}</p>
                <p className="text-xs opacity-90">Total Students</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white' }}>
                <i className="fas fa-check-circle text-2xl mb-2"></i>
                <p className="text-2xl font-bold">{stats.totalExams}</p>
                <p className="text-xs opacity-90">Exams Taken</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', color: 'white' }}>
                <i className="fas fa-chart-line text-2xl mb-2"></i>
                <p className="text-2xl font-bold">{stats.avgScore}%</p>
                <p className="text-xs opacity-90">Average Score</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: 'linear-gradient(135deg, #ef4444, #f97316)', color: 'white' }}>
                <i className="fas fa-shield-virus text-2xl mb-2"></i>
                <p className="text-2xl font-bold">{stats.totalViolations}</p>
                <p className="text-xs opacity-90">Total Violations</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: 'linear-gradient(135deg, #06b6d4, #3b82f6)', color: 'white' }}>
                <i className="fas fa-book text-2xl mb-2"></i>
                <p className="text-2xl font-bold">{stats.totalCourses}</p>
                <p className="text-xs opacity-90">Total Courses</p>
              </div>
              <div className="rounded-xl p-4 text-center" style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)', color: 'white' }}>
                <i className="fas fa-user-check text-2xl mb-2"></i>
                <p className="text-2xl font-bold">{stats.activeUsers}</p>
                <p className="text-xs opacity-90">Active Users (7d)</p>
              </div>
            </div>

            <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                <i className="fas fa-history mr-2 text-purple-500"></i>
                Recent Login/Logout Activity
              </h3>
              <div className="overflow-x-auto max-h-64 overflow-y-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b sticky top-0" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                      <th className="text-left py-2 px-3 text-xs" style={{ color: 'var(--text-secondary)' }}>User</th>
                      <th className="text-left py-2 px-3 text-xs" style={{ color: 'var(--text-secondary)' }}>Action</th>
                      <th className="text-left py-2 px-3 text-xs" style={{ color: 'var(--text-secondary)' }}>Time</th>
                      <th className="text-left py-2 px-3 text-xs" style={{ color: 'var(--text-secondary)' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loginActivity.slice(0, 10).map((activity, idx) => (
                      <tr key={idx} className="border-b hover:bg-surface-hover" style={{ borderColor: 'var(--border)' }}>
                        <td className="py-2 px-3 text-sm" style={{ color: 'var(--text-primary)' }}>{activity.userName}</td>
                        <td className="py-2 px-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${activity.action === 'login' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                            {activity.action === 'login' ? '🔓 Login' : '🔒 Logout'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-xs" style={{ color: 'var(--text-tertiary)' }}>{activity.date}</td>
                        <td className="py-2 px-3">
                          <button onClick={() => handleDeleteLoginActivity(activity.id)} className="p-1 rounded hover:bg-red-500/20 text-red-400">
                            <i className="fas fa-trash text-xs"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {loginActivity.length === 0 && (
                      <tr><td colSpan="4" className="text-center py-4 text-tertiary">No login activity recorded</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Students Tab */}
        {selectedTab === 'students' && (
          <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                <i className="fas fa-users mr-2 text-purple-500"></i>
                Student Management ({filteredStudents.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--border)' }}>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Student</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Email</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Progress</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Exams</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Avg Score</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Violations</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Last Login</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, idx) => (
                    <tr key={idx} className="border-b hover:bg-surface-hover" style={{ borderColor: 'var(--border)' }}>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                            <i className="fas fa-user text-white text-xs"></i>
                          </div>
                          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{student.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{student.email}</td>
                      <td className="py-3 px-3">
                        <div className="w-24">
                          <div className="flex justify-between text-xs mb-1">
                            <span style={{ color: 'var(--text-tertiary)' }}>Progress</span>
                            <span className="text-purple-400">{Math.round(student.courseProgress)}%</span>
                          </div>
                          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
                            <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${student.courseProgress}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center">{student.examCount}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${student.avgScore >= 70 ? 'bg-green-500/20 text-green-500' : student.avgScore >= 40 ? 'bg-yellow-500/20 text-yellow-500' : 'bg-red-500/20 text-red-500'}`}>
                          {student.avgScore.toFixed(0)}%
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <button 
                          onClick={() => viewViolationDetails(student)}
                          className={`px-2 py-1 rounded-full text-xs ${student.totalViolations > 0 ? 'bg-red-500/20 text-red-400 cursor-pointer hover:bg-red-500/30' : 'bg-gray-500/20 text-gray-400'}`}
                          disabled={student.totalViolations === 0}
                        >
                          {student.totalViolations} {student.totalViolations === 1 ? 'warning' : 'warnings'}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-xs" style={{ color: 'var(--text-tertiary)' }}>{new Date(student.lastLogin).toLocaleDateString()}</td>
                      <td className="py-3 px-3">
                        <div className="flex gap-2">
                          <button onClick={() => viewCourseResetOptions(student)} className="p-1.5 rounded-lg hover:bg-blue-500/20 text-blue-400 transition" title="Reset Course Progress">
                            <i className="fas fa-book-open"></i>
                          </button>
                          <button onClick={() => handleResetStudentProgress(student.id, student.name)} className="p-1.5 rounded-lg hover:bg-yellow-500/20 text-yellow-400 transition" title="Reset All Progress">
                            <i className="fas fa-undo-alt"></i>
                          </button>
                          <button onClick={() => handleRemoveStudent(student.id, student.name)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 transition" title="Remove Student">
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredStudents.length === 0 && (
                <div className="text-center py-8" style={{ color: 'var(--text-tertiary)' }}>No students found</div>
              )}
            </div>
          </div>
        )}

        {/* Course Reset Modal */}
        {showCourseResetModal && selectedStudent && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  <i className="fas fa-book-open mr-2 text-blue-500"></i>
                  Reset Course Progress - {selectedStudent.name}
                </h2>
                <button onClick={() => setShowCourseResetModal(false)} className="text-2xl" style={{ color: 'var(--text-tertiary)' }}>&times;</button>
              </div>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Select a course to reset progress for:</p>
              <div className="space-y-3">
                {selectedStudent.courseWiseProgress?.map((course, idx) => (
                  <div key={idx} className="p-4 rounded-xl" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{course.courseTitle}</h3>
                        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                          Modules: {course.modulesCompleted}/{course.totalModules} | Topics: {course.topicsCompleted}/{course.totalTopics}
                        </p>
                      </div>
                      {course.examPassed && (
                        <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-500">
                          <i className="fas fa-certificate mr-1"></i>Certified
                        </span>
                      )}
                    </div>
                    <div className="mb-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span style={{ color: 'var(--text-tertiary)' }}>Progress</span>
                        <span className="text-purple-400">{Math.round(course.modulesProgress)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
                        <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${course.modulesProgress}%` }}></div>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      {course.examPassed && (
                        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Exam Score: {course.examScore.toFixed(0)}%</span>
                      )}
                      <button
                        onClick={() => {
                          handleResetIndividualCourse(selectedStudent.id, selectedStudent.name, course.courseId, course.courseTitle);
                        }}
                        className="px-3 py-1.5 bg-red-500/20 text-red-400 rounded-lg text-sm hover:bg-red-500/30 transition"
                      >
                        <i className="fas fa-undo-alt mr-1"></i>Reset This Course
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={() => setShowCourseResetModal(false)} className="w-full mt-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold">
                Close
              </button>
            </div>
          </div>
        )}

        {/* Violation Details Modal */}
        {showViolationModal && selectedStudent && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                  <i className="fas fa-shield-alt mr-2 text-red-500"></i>
                  Violation Details - {selectedStudent.name}
                </h2>
                <button onClick={() => setShowViolationModal(false)} className="text-2xl" style={{ color: 'var(--text-tertiary)' }}>&times;</button>
              </div>
              <div className="mb-4 p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <p className="text-sm">Total Violations: <span className="font-bold text-red-400">{selectedStudent.totalViolations || 0}</span></p>
              </div>
              {selectedViolations.length > 0 ? (
                <div className="space-y-3">
                  {selectedViolations.map((violation, idx) => (
                    <div key={idx} className="p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-medium text-purple-400">{violation.courseName}</span>
                          <p className="text-xs text-gray-400">Course ID: {violation.courseId}</p>
                        </div>
                        <span className="text-sm text-yellow-500 font-semibold">{violation.warnings} warnings</span>
                      </div>
                      <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>Date: {violation.date}</p>
                      <p className="text-xs mt-1">Score: {violation.score}/{violation.total} ({((violation.score/violation.total)*100).toFixed(1)}%)</p>
                      {violation.passed && (
                        <p className="text-xs text-green-500 mt-1">✓ Passed the exam</p>
                      )}
                      {violation.violationReasons && violation.violationReasons.length > 0 && (
                        <div className="mt-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                          <p className="text-xs font-semibold text-red-400 mb-1">Violation Reasons:</p>
                          <ul className="text-xs text-gray-400 pl-4">
                            {violation.violationReasons.map((reason, i) => (
                              <li key={i}>• {reason}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8" style={{ color: 'var(--text-tertiary)' }}>No violation records found</div>
              )}
              <button onClick={() => setShowViolationModal(false)} className="w-full mt-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold">Close</button>
            </div>
          </div>
        )}

        {/* Courses Tab */}
        {selectedTab === 'courses' && (
          <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                <i className="fas fa-book mr-2 text-purple-500"></i>
                Course Management ({filteredCourses.length})
              </h3>
              <button onClick={() => setShowAddCourseModal(true)} className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white text-sm font-semibold hover:scale-105 transition">
                <i className="fas fa-plus mr-2"></i>Add Course
              </button>
            </div>
            <div className="space-y-4">
              {filteredCourses.map((course) => (
                <div key={course.id} className="rounded-xl overflow-hidden" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                  <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-surface-hover transition" onClick={() => toggleCourseExpand(course.id)}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-r ${course.color} rounded-xl flex items-center justify-center`}>
                        <span className="text-white text-xl">{course.icon}</span>
                      </div>
                      <div>
                        <h4 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{course.title}</h4>
                        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{course.category} • {course.level} • {course.modules?.length || 0} modules</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={(e) => { e.stopPropagation(); setSelectedCourse(course); setShowEditCourseModal(true); }} className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-400 transition">
                        <i className="fas fa-edit"></i>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDeleteCourse(course.id, course.title); }} className="p-2 rounded-lg hover:bg-red-500/20 text-red-400 transition">
                        <i className="fas fa-trash"></i>
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); toggleCourseExpand(course.id); }} className="p-2 rounded-lg hover:bg-gray-500/20 transition">
                        <i className={`fas fa-chevron-${expandedCourse === course.id ? 'up' : 'down'}`} style={{ color: 'var(--text-tertiary)' }}></i>
                      </button>
                    </div>
                  </div>
                  
                  {expandedCourse === course.id && (
                    <div className="p-4 pl-12 border-t" style={{ borderColor: 'var(--border)' }}>
                      <div className="flex justify-between items-center mb-3">
                        <h5 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Modules ({course.modules?.length || 0})</h5>
                        <button onClick={() => { setSelectedCourse(course); setShowAddModuleModal(true); }} className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs hover:bg-green-500/30 transition">
                          <i className="fas fa-plus mr-1"></i>Add Module
                        </button>
                      </div>
                      <div className="space-y-3">
                        {course.modules?.map((module) => (
                          <div key={module.id} className="rounded-lg overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                            <div className="p-3 flex items-center justify-between cursor-pointer hover:bg-surface-hover transition" onClick={() => toggleModuleExpand(module.id)}>
                              <div className="flex items-center gap-2">
                                <i className="fas fa-folder text-yellow-500"></i>
                                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{module.title}</span>
                                <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>({module.topics?.length || 0} topics)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button onClick={(e) => { e.stopPropagation(); setSelectedCourse(course); setSelectedModule(module); setShowEditModuleModal(true); }} className="p-1.5 rounded-lg hover:bg-blue-500/20 text-blue-400 transition">
                                  <i className="fas fa-edit text-xs"></i>
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); handleDeleteModule(course, module.id, module.title); }} className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 transition">
                                  <i className="fas fa-trash text-xs"></i>
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); toggleModuleExpand(module.id); }} className="p-1.5 rounded-lg hover:bg-gray-500/20 transition">
                                  <i className={`fas fa-chevron-${expandedModule === module.id ? 'up' : 'down'} text-xs`} style={{ color: 'var(--text-tertiary)' }}></i>
                                </button>
                              </div>
                            </div>
                            
                            {expandedModule === module.id && (
                              <div className="p-3 pl-8 border-t" style={{ borderColor: 'var(--border)' }}>
                                <div className="flex justify-between items-center mb-3">
                                  <h6 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Topics ({module.topics?.length || 0})</h6>
                                  <button onClick={() => { setSelectedCourse(course); setSelectedModule(module); setShowAddTopicModal(true); }} className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs hover:bg-green-500/30 transition">
                                    <i className="fas fa-plus mr-1"></i>Add Topic
                                  </button>
                                </div>
                                <div className="space-y-2">
                                  {module.topics?.map((topic) => (
                                    <div key={topic.id} className="p-2 rounded-lg flex items-center justify-between" style={{ background: 'var(--bg-tertiary)' }}>
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                          <i className="fas fa-file-alt text-blue-400 text-xs"></i>
                                          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{topic.name}</span>
                                        </div>
                                        <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>{topic.definition?.substring(0, 100)}...</p>
                                      </div>
                                      <div className="flex items-center gap-2 ml-4">
                                        <button onClick={() => { setSelectedCourse(course); setSelectedModule(module); setSelectedTopic(topic); setShowEditTopicModal(true); }} className="p-1.5 rounded-lg hover:bg-blue-500/20 text-blue-400 transition">
                                          <i className="fas fa-edit text-xs"></i>
                                        </button>
                                        <button onClick={() => handleDeleteTopic(course, module, topic.id, topic.name)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 transition">
                                          <i className="fas fa-trash text-xs"></i>
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                  {(!module.topics || module.topics.length === 0) && (
                                    <p className="text-center text-xs py-4" style={{ color: 'var(--text-tertiary)' }}>No topics yet. Click "Add Topic" to create one.</p>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                        {(!course.modules || course.modules.length === 0) && (
                          <p className="text-center text-sm py-4" style={{ color: 'var(--text-tertiary)' }}>No modules yet. Click "Add Module" to create one.</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {filteredCourses.length === 0 && (
                <div className="text-center py-8" style={{ color: 'var(--text-tertiary)' }}>No courses found</div>
              )}
            </div>
          </div>
        )}

        {/* Exam Results Tab */}
        {selectedTab === 'exam-results' && (
          <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                <i className="fas fa-file-alt mr-2 text-purple-500"></i>
                Exam Results ({recentResults.length})
              </h3>
              <button onClick={() => handleResetAllExamData()} className="px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-semibold hover:bg-red-500/30 transition">
                <i className="fas fa-trash-alt mr-2"></i>Reset All Data
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--border)' }}>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Student</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Course</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Score</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Percentage</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Status</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Warnings</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Date</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentResults.map((result, idx) => {
                    const course = courses.find(c => c.id === result.courseId);
                    return (
                      <tr key={idx} className="border-b hover:bg-surface-hover" style={{ borderColor: 'var(--border)' }}>
                        <td className="py-3 px-3" style={{ color: 'var(--text-primary)' }}>{result.userName}</td>
                        <td className="py-3 px-3" style={{ color: 'var(--text-secondary)' }}>{course?.title || `Course ${result.courseId}`}</td>
                        <td className="py-3 px-3" style={{ color: 'var(--text-primary)' }}>{result.score}/{result.total}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${result.percentage >= 70 ? 'bg-green-500/20 text-green-500' : result.percentage >= 40 ? 'bg-yellow-500/20 text-yellow-500' : 'bg-red-500/20 text-red-500'}`}>
                            {result.percentage?.toFixed(1)}%
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {result.passed ? (
                            <span className="px-2 py-1 rounded-full text-xs bg-green-500/20 text-green-500">Passed</span>
                          ) : (
                            <span className="px-2 py-1 rounded-full text-xs bg-red-500/20 text-red-500">Failed</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {result.warnings > 0 ? (
                            <span className="text-yellow-500">{result.warnings}</span>
                          ) : (
                            <span className="text-green-500">0</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-xs" style={{ color: 'var(--text-tertiary)' }}>{new Date(result.timestamp).toLocaleDateString()}</td>
                        <td className="py-3 px-3">
                          <button onClick={() => handleDeleteExamResult(result.timestamp, result.userName)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 transition">
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {recentResults.length === 0 && (
                <div className="text-center py-8" style={{ color: 'var(--text-tertiary)' }}>No exam results found</div>
              )}
            </div>
          </div>
        )}

        {/* Login Activity Tab */}
        {selectedTab === 'login-activity' && (
          <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              <i className="fas fa-history mr-2 text-purple-500"></i>
              Login/Logout Activity Log
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--border)' }}>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>User</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Email</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Action</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Date & Time</th>
                    <th className="text-left py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loginActivity.map((activity, idx) => (
                    <tr key={idx} className="border-b hover:bg-surface-hover" style={{ borderColor: 'var(--border)' }}>
                      <td className="py-3 px-3" style={{ color: 'var(--text-primary)' }}>{activity.userName}</td>
                      <td className="py-3 px-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{activity.userEmail || '-'}</td>
                      <td className="py-3 px-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${activity.action === 'login' ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
                          {activity.action === 'login' ? '🔓 Login' : '🔒 Logout'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-sm" style={{ color: 'var(--text-tertiary)' }}>{activity.date}</td>
                      <td className="py-3 px-3">
                        <button onClick={() => handleDeleteLoginActivity(activity.id)} className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 transition">
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {loginActivity.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center py-8" style={{ color: 'var(--text-tertiary)' }}>No login activity recorded</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add Course Modal */}
      {showAddCourseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl max-w-md w-full p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Add New Course</h2>
            <div className="space-y-4">
              <input type="text" placeholder="Course Title" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} />
              <input type="text" placeholder="Icon (emoji)" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={newCourse.icon} onChange={(e) => setNewCourse({...newCourse, icon: e.target.value})} />
              <textarea placeholder="Description" rows="3" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={newCourse.description} onChange={(e) => setNewCourse({...newCourse, description: e.target.value})} />
              <select className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={newCourse.level} onChange={(e) => setNewCourse({...newCourse, level: e.target.value})}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <div className="flex gap-3">
                <button onClick={handleAddCourse} className="flex-1 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold">Add Course</button>
                <button onClick={() => setShowAddCourseModal(false)} className="flex-1 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Course Modal */}
      {showEditCourseModal && selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl max-w-md w-full p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Edit Course</h2>
            <div className="space-y-4">
              <input type="text" placeholder="Course Title" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={selectedCourse.title} onChange={(e) => setSelectedCourse({...selectedCourse, title: e.target.value})} />
              <input type="text" placeholder="Icon (emoji)" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={selectedCourse.icon} onChange={(e) => setSelectedCourse({...selectedCourse, icon: e.target.value})} />
              <textarea placeholder="Description" rows="3" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={selectedCourse.description} onChange={(e) => setSelectedCourse({...selectedCourse, description: e.target.value})} />
              <select className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={selectedCourse.level} onChange={(e) => setSelectedCourse({...selectedCourse, level: e.target.value})}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <div className="flex gap-3">
                <button onClick={handleEditCourse} className="flex-1 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold">Save Changes</button>
                <button onClick={() => setShowEditCourseModal(false)} className="flex-1 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Module Modal */}
      {showAddModuleModal && selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl max-w-md w-full p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Add Module to {selectedCourse.title}</h2>
            <div className="space-y-4">
              <input type="text" placeholder="Module Title" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={newModule.title} onChange={(e) => setNewModule({...newModule, title: e.target.value})} />
              <div className="flex gap-3">
                <button onClick={handleAddModule} className="flex-1 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold">Add Module</button>
                <button onClick={() => setShowAddModuleModal(false)} className="flex-1 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Module Modal */}
      {showEditModuleModal && selectedModule && selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl max-w-md w-full p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Edit Module</h2>
            <div className="space-y-4">
              <input type="text" placeholder="Module Title" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={selectedModule.title} onChange={(e) => setSelectedModule({...selectedModule, title: e.target.value})} />
              <div className="flex gap-3">
                <button onClick={handleEditModule} className="flex-1 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold">Save Changes</button>
                <button onClick={() => setShowEditModuleModal(false)} className="flex-1 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Topic Modal */}
      {showAddTopicModal && selectedCourse && selectedModule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl max-w-md w-full p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Add Topic to {selectedModule.title}</h2>
            <div className="space-y-4">
              <input type="text" placeholder="Topic Name" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={newTopic.name} onChange={(e) => setNewTopic({...newTopic, name: e.target.value})} />
              <textarea placeholder="Definition" rows="2" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={newTopic.definition} onChange={(e) => setNewTopic({...newTopic, definition: e.target.value})} />
              <textarea placeholder="Example" rows="2" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={newTopic.example} onChange={(e) => setNewTopic({...newTopic, example: e.target.value})} />
              <div className="flex gap-3">
                <button onClick={handleAddTopic} className="flex-1 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold">Add Topic</button>
                <button onClick={() => setShowAddTopicModal(false)} className="flex-1 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Topic Modal */}
      {showEditTopicModal && selectedTopic && selectedModule && selectedCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl max-w-md w-full p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h2 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Edit Topic</h2>
            <div className="space-y-4">
              <input type="text" placeholder="Topic Name" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={selectedTopic.name} onChange={(e) => setSelectedTopic({...selectedTopic, name: e.target.value})} />
              <textarea placeholder="Definition" rows="2" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={selectedTopic.definition} onChange={(e) => setSelectedTopic({...selectedTopic, definition: e.target.value})} />
              <textarea placeholder="Example" rows="2" className="w-full px-4 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }} value={selectedTopic.example} onChange={(e) => setSelectedTopic({...selectedTopic, example: e.target.value})} />
              <div className="flex gap-3">
                <button onClick={handleEditTopic} className="flex-1 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold">Save Changes</button>
                <button onClick={() => setShowEditTopicModal(false)} className="flex-1 py-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl max-w-md w-full p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-yellow-500/20 flex items-center justify-center">
                <i className="fas fa-exclamation-triangle text-3xl text-yellow-500"></i>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Confirm Action</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{confirmMessage}</p>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => { if (confirmAction) confirmAction(); }} className="flex-1 py-2 bg-red-500 rounded-xl text-white font-semibold transition hover:bg-red-600">Confirm</button>
              <button onClick={() => setShowConfirmModal(false)} className="flex-1 py-2 rounded-xl transition" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;