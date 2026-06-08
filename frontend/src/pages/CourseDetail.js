import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';
import courseContentData from '../data/courseContentData';
import toast from 'react-hot-toast';

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  
  // Convert courseId to number
  const courseIdNum = parseInt(courseId);
  
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [showMarkCompleteModal, setShowMarkCompleteModal] = useState(false);
  const [currentTopicData, setCurrentTopicData] = useState(null);
  const [completedTopics, setCompletedTopics] = useState({});
  const [completedModules, setCompletedModules] = useState([]);
  const [examPassed, setExamPassed] = useState(false);
  const [examScore, setExamScore] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper function to escape HTML in examples
  const escapeHtml = (text) => {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  // Get admin courses from localStorage
  const getAdminCourses = () => {
    const adminCoursesData = localStorage.getItem('admin_courses_data');
    if (adminCoursesData) {
      try {
        return JSON.parse(adminCoursesData);
      } catch (e) {
        console.error('Error parsing admin courses:', e);
        return null;
      }
    }
    return null;
  };

  // Get custom courses (courses added by admin with ID > 20)
  const getCustomCourses = () => {
    const customCoursesData = localStorage.getItem('custom_courses');
    if (customCoursesData) {
      try {
        return JSON.parse(customCoursesData);
      } catch (e) {
        console.error('Error parsing custom courses:', e);
        return [];
      }
    }
    return [];
  };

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
  
  // Get default modules for fallback
  const getDefaultModules = (courseNum) => {
    return [
      { id: 1, title: `Module 1: Introduction`, topics: ['Welcome', 'Course Overview', 'Getting Started'] },
      { id: 2, title: `Module 2: Core Concepts`, topics: ['Basic Principles', 'Key Concepts', 'Fundamentals'] },
      { id: 3, title: `Module 3: Practical Applications`, topics: ['Examples', 'Practice', 'Case Studies'] },
      { id: 4, title: `Module 4: Advanced Topics`, topics: ['Advanced Concepts', 'Best Practices', 'Optimization'] },
      { id: 5, title: `Module 5: Final Preparation`, topics: ['Review', 'Practice Exam', 'Final Assessment'] }
    ];
  };

  // Get course data from various sources
  const getCourseData = () => {
    console.log('=== Loading course data for ID:', courseIdNum);
    
    // First check for custom courses (admin added with ID > 20)
    const customCourses = getCustomCourses();
    const customCourse = customCourses.find(c => c.id === courseIdNum);
    if (customCourse && customCourse.modules && customCourse.modules.length > 0) {
      console.log('Using custom course data (admin added):', customCourse.title);
      return {
        id: customCourse.id,
        title: customCourse.title,
        icon: customCourse.icon || '📚',
        color: customCourse.color || 'from-purple-500 to-pink-500',
        modules: customCourse.modules.map((module, idx) => ({
          id: module.id || idx + 1,
          title: module.title,
          topics: module.topics ? module.topics.map(t => t.name || t) : []
        })),
        duration: customCourse.duration || '40 hours',
        level: customCourse.level || 'Intermediate',
        category: customCourse.category || 'Custom Course',
        description: customCourse.description || 'This course was added by admin',
        skills: customCourse.skills || ['Learning', 'Development']
      };
    }
    
    // Then check for admin-updated existing courses
    const adminCourses = getAdminCourses();
    if (adminCourses && adminCourses[courseIdNum]) {
      const adminCourse = adminCourses[courseIdNum];
      if (adminCourse && adminCourse.modules && adminCourse.modules.length > 0) {
        console.log('Using admin-updated course data:', adminCourse.title);
        return {
          id: courseIdNum,
          title: adminCourse.title,
          icon: adminCourse.icon || getDefaultIcon(courseIdNum),
          color: adminCourse.color || getDefaultColor(courseIdNum),
          modules: adminCourse.modules.map((module, idx) => ({
            id: module.id || idx + 1,
            title: module.title,
            topics: module.topics ? module.topics.map(t => t.name || t) : []
          })),
          duration: adminCourse.duration || '40 hours',
          level: adminCourse.level || 'Intermediate',
          category: adminCourse.category || 'General',
          description: adminCourse.description || `Course ${courseIdNum} description`,
          skills: adminCourse.skills || []
        };
      }
    }
    
    // Then try from static courseContentData
    const staticCourse = courseContentData[courseIdNum];
    if (staticCourse && staticCourse.modules && staticCourse.modules.length > 0) {
      console.log('Using static course data:', staticCourse.title);
      return {
        id: courseIdNum,
        title: staticCourse.title,
        icon: staticCourse.icon || getDefaultIcon(courseIdNum),
        color: staticCourse.color || getDefaultColor(courseIdNum),
        modules: staticCourse.modules.map((module, idx) => ({
          id: idx + 1,
          title: module.title,
          topics: module.topics ? module.topics.map(t => t.name) : []
        })),
        duration: staticCourse.duration || '40 hours',
        level: staticCourse.level || 'Intermediate',
        category: staticCourse.category || 'General',
        description: staticCourse.description || `Course ${courseIdNum} description`,
        skills: staticCourse.skills || []
      };
    }
    
    // Final fallback for any course ID
    console.log('Using fallback data for course:', courseIdNum);
    return {
      id: courseIdNum,
      title: getDefaultTitle(courseIdNum),
      icon: getDefaultIcon(courseIdNum),
      color: getDefaultColor(courseIdNum),
      modules: getDefaultModules(courseIdNum),
      duration: '40 hours',
      level: 'Intermediate',
      category: 'General',
      description: `Welcome to ${getDefaultTitle(courseIdNum)}. This course will help you master essential skills.`,
      skills: ['Programming', 'Development', 'Problem Solving']
    };
  };

  // Get topic content from various sources
  const getTopicContent = (courseNum, moduleId, topicName) => {
    console.log(`Getting content for course ${courseNum}, module ${moduleId}, topic: ${topicName}`);
    
    // First check custom courses
    const customCourses = getCustomCourses();
    const customCourse = customCourses.find(c => c.id === courseNum);
    if (customCourse && customCourse.modules && customCourse.modules[moduleId]) {
      const module = customCourse.modules[moduleId];
      const topic = module.topics?.find(t => t.name === topicName);
      if (topic && topic.definition) {
        return {
          content: `
            <div class="topic-content">
              <h2>${topicName}</h2>
              <div class="definition-box">
                <h3>📖 Definition</h3>
                <p>${topic.definition}</p>
              </div>
              ${topic.example ? `
              <div class="example-box">
                <h3>💻 Example</h3>
                <pre><code>${escapeHtml(topic.example)}</code></pre>
              </div>
              ` : ''}
              <div class="why-matters">
                <h3>💡 Why This Matters</h3>
                <p>Mastering ${topicName.toLowerCase()} is essential for becoming proficient in ${customCourse.title}.</p>
              </div>
            </div>
          `
        };
      }
    }
    
    // Check admin-updated courses
    const adminCourses = getAdminCourses();
    if (adminCourses && adminCourses[courseNum]) {
      const adminCourse = adminCourses[courseNum];
      if (adminCourse && adminCourse.modules && adminCourse.modules[moduleId]) {
        const module = adminCourse.modules[moduleId];
        const topic = module.topics?.find(t => t.name === topicName);
        if (topic && topic.definition) {
          return {
            content: `
              <div class="topic-content">
                <h2>${topicName}</h2>
                <div class="definition-box">
                  <h3>📖 Definition</h3>
                  <p>${topic.definition}</p>
                </div>
                ${topic.example ? `
                <div class="example-box">
                  <h3>💻 Example</h3>
                  <pre><code>${escapeHtml(topic.example)}</code></pre>
                </div>
                ` : ''}
                <div class="why-matters">
                  <h3>💡 Why This Matters</h3>
                  <p>Mastering ${topicName.toLowerCase()} is essential for becoming proficient in ${adminCourse.title}.</p>
                </div>
              </div>
            `
          };
        }
      }
    }
    
    // Check static courseContentData
    const staticCourse = courseContentData[courseNum];
    if (staticCourse && staticCourse.modules && staticCourse.modules[moduleId]) {
      const module = staticCourse.modules[moduleId];
      const topic = module.topics?.find(t => t.name === topicName);
      if (topic && topic.definition) {
        return {
          content: `
            <div class="topic-content">
              <h2>${topicName}</h2>
              <div class="definition-box">
                <h3>📖 Definition</h3>
                <p>${topic.definition}</p>
              </div>
              ${topic.example ? `
              <div class="example-box">
                <h3>💻 Example</h3>
                <pre><code>${escapeHtml(topic.example)}</code></pre>
              </div>
              ` : ''}
              <div class="why-matters">
                <h3>💡 Why This Matters</h3>
                <p>Mastering ${topicName.toLowerCase()} is essential for becoming proficient in ${staticCourse.title}.</p>
              </div>
            </div>
          `
        };
      }
    }
    
    // Default fallback content
    return {
      content: `
        <div class="topic-content">
          <h2>${topicName}</h2>
          <div class="definition-box">
            <h3>📖 About This Topic</h3>
            <p>This topic covers important concepts related to ${topicName} in ${getDefaultTitle(courseNum)}.</p>
          </div>
          <div class="why-matters">
            <h3>💡 Why This Matters</h3>
            <p>Understanding ${topicName} is crucial for your success in this course. Take your time to master these concepts.</p>
          </div>
          <div class="example-box">
            <h3>💻 Key Takeaways</h3>
            <p>After completing this topic, you will have a solid foundation in ${topicName}.</p>
          </div>
        </div>
      `
    };
  };

  // Load course data
  const loadCourseData = () => {
    const course = getCourseData();
    console.log('=== FINAL COURSE DATA ===');
    console.log('Course ID:', course.id);
    console.log('Course Title:', course.title);
    console.log('Modules:', course.modules.length);
    if (course.modules[0]) {
      console.log('First module topics:', course.modules[0].topics);
    }
    setCurrentCourse(course);
    setLoading(false);
  };

  // Load user progress
  const loadUserProgress = () => {
    if (!currentCourse || !user?.id) return;
    
    console.log('Loading progress for course:', courseIdNum);
    
    const savedTopics = JSON.parse(localStorage.getItem(`course_${courseIdNum}_completed_topics_${user.id}`) || '{}');
    setCompletedTopics(savedTopics);
    
    const savedModules = JSON.parse(localStorage.getItem(`course_${courseIdNum}_completed_modules_${user.id}`) || '[]');
    setCompletedModules(savedModules);
    
    const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
    const userResults = examResults.filter(r => r.userId === user.id && r.courseId === courseIdNum);
    const hasPassed = userResults.some(r => r.passed === true);
    const latestExam = userResults.sort((a, b) => b.timestamp - a.timestamp)[0];
    
    setExamPassed(hasPassed);
    if (latestExam) setExamScore(latestExam.percentage);
    
    // Find first incomplete topic
    if (currentCourse && currentCourse.modules && currentCourse.modules.length > 0) {
      let found = false;
      for (let mIdx = 0; mIdx < currentCourse.modules.length; mIdx++) {
        const module = currentCourse.modules[mIdx];
        if (!module.topics || module.topics.length === 0) continue;
        
        for (let tIdx = 0; tIdx < module.topics.length; tIdx++) {
          const topicKey = `${mIdx}_${tIdx}`;
          if (!savedTopics[topicKey]) {
            setSelectedModule(mIdx);
            setSelectedTopic(tIdx);
            const topicName = module.topics[tIdx];
            const contentData = getTopicContent(courseIdNum, mIdx, topicName);
            setCurrentTopicData({
              module: module,
              topicName: topicName,
              moduleIdx: mIdx,
              topicIdx: tIdx,
              content: contentData.content
            });
            found = true;
            break;
          }
        }
        if (found) break;
      }
      
      if (!found && currentCourse.modules.length > 0 && currentCourse.modules[0].topics.length > 0) {
        setSelectedModule(0);
        setSelectedTopic(0);
        const topicName = currentCourse.modules[0].topics[0];
        const contentData = getTopicContent(courseIdNum, 0, topicName);
        setCurrentTopicData({
          module: currentCourse.modules[0],
          topicName: topicName,
          moduleIdx: 0,
          topicIdx: 0,
          content: contentData.content
        });
      }
    }
  };

  // Listen for storage changes (admin updates)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'admin_courses_data' || e.key === 'custom_courses') {
        toast.info('Course content updated by admin. Refreshing...', { duration: 3000 });
        loadCourseData();
        setTimeout(() => loadUserProgress(), 100);
      }
      if (e.key === 'exam_results') {
        loadUserProgress();
      }
      // Check for progress reset
      if (e.key === `course_${courseIdNum}_completed_modules_${user?.id}`) {
        const savedModules = JSON.parse(e.newValue || '[]');
        setCompletedModules(savedModules);
        if (currentCourse) {
          const totalModules = currentCourse.modules.length;
          // Progress will be recalculated
        }
        setRefreshKey(prev => prev + 1);
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [courseIdNum, user, currentCourse]);

  // Listen for progress reset events
  useEffect(() => {
    const handleProgressReset = (e) => {
      if (e.detail?.studentId === user?.id && e.detail?.courseId === courseIdNum) {
        toast.info('Course progress has been reset by admin', { duration: 3000 });
        loadUserProgress();
      }
    };
    
    window.addEventListener('courseProgressReset', handleProgressReset);
    window.addEventListener('allProgressReset', handleProgressReset);
    
    return () => {
      window.removeEventListener('courseProgressReset', handleProgressReset);
      window.removeEventListener('allProgressReset', handleProgressReset);
    };
  }, [user, courseIdNum]);

  // Initial load
  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/');
      return;
    }
    loadCourseData();
  }, [courseIdNum, user, navigate]);

  // Load user progress when course data is ready
  useEffect(() => {
    if (currentCourse && !loading) {
      loadUserProgress();
    }
  }, [currentCourse, loading]);

  const [refreshKey, setRefreshKey] = useState(0);

  const selectTopic = (moduleIdx, topicIdx) => {
    if (!currentCourse || !currentCourse.modules[moduleIdx]) return;
    
    const module = currentCourse.modules[moduleIdx];
    const topicName = module.topics[topicIdx];
    const contentData = getTopicContent(courseIdNum, moduleIdx, topicName);
    setSelectedModule(moduleIdx);
    setSelectedTopic(topicIdx);
    setCurrentTopicData({
      module: module,
      topicName: topicName,
      moduleIdx: moduleIdx,
      topicIdx: topicIdx,
      content: contentData.content
    });
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const markCurrentAsComplete = () => {
    if (selectedModule === null || selectedTopic === null) return;
    
    const topicKey = `${selectedModule}_${selectedTopic}`;
    
    if (!completedTopics[topicKey]) {
      const newCompletedTopics = { ...completedTopics, [topicKey]: true };
      setCompletedTopics(newCompletedTopics);
      localStorage.setItem(`course_${courseIdNum}_completed_topics_${user.id}`, JSON.stringify(newCompletedTopics));
      
      const currentModule = currentCourse.modules[selectedModule];
      const allTopicsInModuleCompleted = currentModule.topics.every((_, tIdx) => 
        newCompletedTopics[`${selectedModule}_${tIdx}`]
      );
      
      if (allTopicsInModuleCompleted && !completedModules.includes(selectedModule)) {
        const newCompletedModules = [...completedModules, selectedModule];
        setCompletedModules(newCompletedModules);
        localStorage.setItem(`course_${courseIdNum}_completed_modules_${user.id}`, JSON.stringify(newCompletedModules));
        showNotification(`🎉 Module ${selectedModule + 1} completed!`, 'success');
      }
      
      setShowMarkCompleteModal(false);
      showNotification('✓ Topic marked as complete!', 'success');
      moveToNextTopic();
    }
  };

  const moveToNextTopic = () => {
    if (selectedModule === null || selectedTopic === null) return;
    
    const currentKey = `${selectedModule}_${selectedTopic}`;
    let newCompletedTopics = { ...completedTopics };
    
    if (!newCompletedTopics[currentKey]) {
      newCompletedTopics[currentKey] = true;
      setCompletedTopics(newCompletedTopics);
      localStorage.setItem(`course_${courseIdNum}_completed_topics_${user.id}`, JSON.stringify(newCompletedTopics));
      
      const currentModuleData = currentCourse.modules[selectedModule];
      const allTopicsInModuleCompleted = currentModuleData.topics.every((_, tIdx) => 
        newCompletedTopics[`${selectedModule}_${tIdx}`]
      );
      
      if (allTopicsInModuleCompleted && !completedModules.includes(selectedModule)) {
        const newCompletedModules = [...completedModules, selectedModule];
        setCompletedModules(newCompletedModules);
        localStorage.setItem(`course_${courseIdNum}_completed_modules_${user.id}`, JSON.stringify(newCompletedModules));
        showNotification(`🎉 Module ${selectedModule + 1} completed!`, 'success');
      }
    }
    
    // Find next incomplete topic
    let found = false;
    for (let mIdx = 0; mIdx < currentCourse.modules.length; mIdx++) {
      const module = currentCourse.modules[mIdx];
      for (let tIdx = 0; tIdx < module.topics.length; tIdx++) {
        const key = `${mIdx}_${tIdx}`;
        if (!newCompletedTopics[key]) {
          selectTopic(mIdx, tIdx);
          found = true;
          break;
        }
      }
      if (found) break;
    }
    
    if (!found) {
      showNotification('🎉 Congratulations! You have completed all topics!', 'success');
    }
  };

  const moveToPreviousTopic = () => {
    if (selectedModule === null || selectedTopic === null) return;
    
    let prevModule = selectedModule;
    let prevTopic = selectedTopic - 1;
    
    if (prevTopic < 0) {
      prevModule = selectedModule - 1;
      if (prevModule >= 0) {
        prevTopic = currentCourse.modules[prevModule].topics.length - 1;
      }
    }
    
    if (prevModule >= 0 && prevTopic >= 0) {
      selectTopic(prevModule, prevTopic);
    }
  };

  const getModuleProgress = (moduleIdx) => {
    if (!currentCourse || !currentCourse.modules[moduleIdx]) return 0;
    
    const module = currentCourse.modules[moduleIdx];
    let completed = 0;
    module.topics.forEach((_, tIdx) => {
      if (completedTopics[`${moduleIdx}_${tIdx}`]) completed++;
    });
    return (completed / module.topics.length) * 100;
  };

  const getCourseProgress = () => {
    if (!currentCourse) return 0;
    
    const totalTopics = currentCourse.modules.reduce((acc, m) => acc + (m.topics?.length || 0), 0);
    if (totalTopics === 0) return 0;
    const completedTopicsCount = Object.keys(completedTopics).length;
    return (completedTopicsCount / totalTopics) * 100;
  };

  const totalModules = currentCourse?.modules?.length || 0;
  const allModulesCompleted = completedModules.length === totalModules && totalModules > 0;

  const handleFinalExam = () => {
    navigate(`/final-exam/${courseIdNum}`);
  };

  const handleBackToOverview = () => {
    navigate(`/course/${courseIdNum}`);
  };

  const showNotification = (message, type = 'success') => {
    const msg = document.createElement('div');
    msg.className = `fixed bottom-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg animate-fade-in text-white ${type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`;
    msg.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'} mr-2"></i>${message}`;
    document.body.appendChild(msg);
    setTimeout(() => msg.remove(), 2000);
  };

  if (examPassed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg-primary)' }}>
        <div className={`bg-gradient-to-r ${currentCourse?.color || 'from-purple-500 to-pink-500'} p-1 rounded-2xl max-w-2xl w-full`}>
          <div className="rounded-2xl p-8 text-center" style={{ background: 'var(--surface)' }}>
            <div className="text-7xl mb-4 animate-bounce">{currentCourse?.icon || '🏆'}</div>
            <i className="fas fa-trophy text-7xl text-yellow-400 mb-4"></i>
            <h1 className="text-3xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>🎉 Course Completed! 🎉</h1>
            <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>Congratulations! You have successfully passed the final exam.</p>
            <div className="bg-green-500/20 rounded-xl p-4 mb-6">
              <p className="text-green-400 font-semibold text-2xl">100% COMPLETE</p>
              <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Final Exam Score: {examScore?.toFixed(1)}%</p>
            </div>
            <div className="flex gap-3 justify-center">
              <button onClick={handleBackToOverview} className="px-6 py-3 bg-purple-500 rounded-xl text-white font-semibold">Back to Course</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !currentCourse || !currentTopicData) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div style={{ color: 'var(--text-primary)' }}>Loading course content for {getDefaultTitle(courseIdNum)}...</div>
      </div>
    );
  }

  const isFirstTopic = selectedModule === 0 && selectedTopic === 0;
  const isLastTopic = selectedModule === totalModules - 1 && selectedTopic === (currentCourse.modules[selectedModule]?.topics?.length || 1) - 1;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Top Navbar */}
      <nav className="sticky top-0 z-50" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg transition" style={{ background: 'var(--bg-tertiary)' }}>
              <i className="fas fa-bars" style={{ color: 'var(--text-primary)' }}></i>
            </button>
            <button onClick={handleBackToOverview} className="flex items-center gap-2 transition" style={{ color: 'var(--text-secondary)' }}>
              <i className="fas fa-arrow-left"></i> Back to Course
            </button>
          </div>
          
          <div className="text-center">
            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{currentCourse.title}</p>
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{Math.round(getCourseProgress())}% Complete</p>
          </div>
          
          <div className="flex items-center gap-3">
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
            <div className="w-6"></div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Left Sidebar */}
        <div className={`fixed left-0 top-14 h-full overflow-y-auto transition-all duration-300 z-40 ${sidebarOpen ? 'w-80' : 'w-0 overflow-hidden'}`} style={{ background: 'var(--surface)', borderRight: '1px solid var(--border)' }}>
          <div className="p-4">
            <div className="mb-6 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{currentCourse.icon}</span>
                <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>{currentCourse.title}</h2>
              </div>
              <div className="mt-2 text-xs text-purple-400">
                <i className="fas fa-infinity mr-1"></i> Learn Anytime - Access all modules
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider" style={{ color: 'var(--text-tertiary)' }}>All Modules</h3>
              {currentCourse.modules.map((module, mIdx) => {
                const moduleProgress = getModuleProgress(mIdx);
                const isModuleCompleted = completedModules.includes(mIdx);
                
                return (
                  <div key={module.id} className="space-y-1">
                    <div 
                      className={`p-3 rounded-lg cursor-pointer transition ${selectedModule === mIdx ? 'bg-purple-500/20' : 'hover:bg-surface'}`}
                      onClick={() => selectTopic(mIdx, 0)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {isModuleCompleted ? (
                            <i className="fas fa-check-circle text-green-400 text-sm"></i>
                          ) : (
                            <div className="w-2 h-2 rounded-full" style={{ background: 'var(--text-tertiary)' }}></div>
                          )}
                          <span className="text-sm font-medium" style={{ color: selectedModule === mIdx ? 'var(--gradient-start)' : 'var(--text-primary)' }}>
                            Module {module.id}: {module.title}
                          </span>
                        </div>
                        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{Math.round(moduleProgress)}%</span>
                      </div>
                      <div className="mt-2">
                        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                          <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${moduleProgress}%` }}></div>
                        </div>
                      </div>
                    </div>
                    
                    {selectedModule === mIdx && (
                      <div className="ml-6 space-y-1 mt-2">
                        {module.topics.map((topic, tIdx) => {
                          const isCompleted = completedTopics[`${mIdx}_${tIdx}`];
                          const isSelected = selectedTopic === tIdx;
                          return (
                            <div
                              key={tIdx}
                              onClick={() => selectTopic(mIdx, tIdx)}
                              className={`flex items-center justify-between py-2 px-3 rounded-lg cursor-pointer transition text-sm ${
                                isSelected ? 'bg-purple-500/20' : 'hover:bg-surface'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                {isCompleted ? (
                                  <i className="fas fa-check-circle text-green-400 text-xs"></i>
                                ) : (
                                  <i className="far fa-circle text-xs" style={{ color: 'var(--text-tertiary)' }}></i>
                                )}
                                <span className={isSelected ? 'font-medium' : ''} style={{ color: isCompleted ? 'var(--text-tertiary)' : 'var(--text-secondary)' }}>
                                  {topic}
                                </span>
                              </div>
                              {!isCompleted && isSelected && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); setShowMarkCompleteModal(true); }}
                                  className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded hover:bg-green-500/30 transition"
                                >
                                  <i className="fas fa-check mr-1"></i> Mark Complete
                                </button>
                              )}
                              {isCompleted && (
                                <span className="text-xs text-green-400">✓ Done</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            
            <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: 'var(--text-secondary)' }}>Course Progress</span>
                <span className="text-purple-400">{Math.round(getCourseProgress())}%</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${getCourseProgress()}%` }}></div>
              </div>
              
              {allModulesCompleted && !examPassed && (
                <button
                  onClick={handleFinalExam}
                  className="w-full mt-4 py-2.5 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl text-white text-sm font-semibold transition hover:scale-105"
                >
                  <i className="fas fa-gavel mr-2"></i>Take Final Exam
                </button>
              )}
              
              <div className="mt-3 text-center text-xs" style={{ color: 'var(--text-tertiary)' }}>
                <i className="fas fa-infinity mr-1"></i> Review any completed topic anytime
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-80' : 'ml-0'}`}>
          <div className="max-w-4xl mx-auto px-6 py-8">
            <div className="mb-6">
              <div className="flex items-center gap-2 text-sm mb-2" style={{ color: 'var(--text-tertiary)' }}>
                <span>{currentTopicData.module.title}</span>
                <i className="fas fa-chevron-right text-xs"></i>
                <span>{currentTopicData.topicName}</span>
              </div>
            </div>

            <div 
              className="prose-content"
              dangerouslySetInnerHTML={{ __html: currentTopicData.content }}
            />
            
            <style>{`
              .prose-content {
                color: var(--text-secondary);
                line-height: 1.6;
              }
              .prose-content h2 {
                color: var(--text-primary);
                font-size: 1.8rem;
                font-weight: 700;
                margin-top: 1.5rem;
                margin-bottom: 1rem;
                border-bottom: 2px solid var(--border);
                padding-bottom: 0.5rem;
              }
              .prose-content h3, .prose-content h4 {
                color: var(--text-primary);
                font-size: 1.3rem;
                font-weight: 600;
                margin-top: 1.25rem;
                margin-bottom: 0.75rem;
              }
              .prose-content p {
                margin-bottom: 1rem;
                line-height: 1.6;
              }
              .prose-content ul, .prose-content ol {
                margin-left: 1.5rem;
                margin-bottom: 1rem;
              }
              .prose-content li {
                margin-bottom: 0.25rem;
              }
              
              .prose-content .definition-box {
                background: rgba(139, 92, 246, 0.1);
                border-left: 4px solid #8b5cf6;
                padding: 1rem;
                border-radius: 8px;
                margin: 1rem 0;
              }
              .prose-content .definition-box h3 {
                margin-top: 0;
                color: #8b5cf6;
              }
              
              .prose-content .example-box {
                background: rgba(16, 185, 129, 0.1);
                border: 1px solid rgba(16, 185, 129, 0.3);
                border-radius: 8px;
                padding: 1rem;
                margin: 1rem 0;
                overflow-x: auto;
              }
              .prose-content .example-box h3 {
                margin-top: 0;
                color: #10b981;
              }
              .prose-content pre {
                background: #1e1e2e;
                padding: 1rem;
                border-radius: 8px;
                overflow-x: auto;
                margin: 0.5rem 0;
              }
              .prose-content code {
                font-family: 'Courier New', monospace;
                font-size: 0.85rem;
                color: #fbbf24;
              }
              
              .prose-content .why-matters {
                margin: 1.5rem 0;
              }
            `}</style>

            <div className="flex justify-between mt-8 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <button 
                onClick={moveToPreviousTopic} 
                disabled={isFirstTopic}
                className={`px-6 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${
                  isFirstTopic 
                    ? 'opacity-50 cursor-not-allowed' 
                    : 'hover:scale-105'
                }`}
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', opacity: isFirstTopic ? 0.5 : 1 }}
              >
                <i className="fas fa-chevron-left"></i> Previous
              </button>
              
              <button 
                onClick={moveToNextTopic}
                className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg text-white font-semibold transition hover:scale-105 flex items-center gap-2"
              >
                {isLastTopic ? 'Complete' : 'Next'} <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mark as Complete Modal */}
      {showMarkCompleteModal && currentTopicData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl max-w-md w-full p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-green-500/20 flex items-center justify-center">
                <i className="fas fa-check-circle text-3xl text-green-500"></i>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Mark as Complete?</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                By clicking "Mark as complete", you confirm that you have viewed and understood this learning content.
              </p>
              <p className="text-xs mt-2 text-purple-400">
                <i className="fas fa-infinity mr-1"></i> You can review this topic anytime after completion
              </p>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowMarkCompleteModal(false)}
                className="flex-1 py-2 rounded-lg transition" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
              >
                Cancel
              </button>
              <button
                onClick={markCurrentAsComplete}
                className="flex-1 py-2 bg-green-500 rounded-lg text-white font-semibold transition hover:bg-green-600"
              >
                Mark as complete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Sidebar Button */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="fixed left-4 top-20 z-50 p-2 rounded-lg shadow-lg transition hover:scale-105"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          <i className="fas fa-bars" style={{ color: 'var(--text-primary)' }}></i>
        </button>
      )}
    </div>
  );
};

export default CourseDetail;