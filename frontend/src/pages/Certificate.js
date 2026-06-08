import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

const CourseOverview = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();
  
  const [courseData, setCourseData] = useState(null);
  const [progress, setProgress] = useState(0);
  const [completedModules, setCompletedModules] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [isExamPassed, setIsExamPassed] = useState(false);
  const [examResult, setExamResult] = useState(null);
  const [showFullCertificate, setShowFullCertificate] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Default courses data (fallback if no admin data)
  const defaultCoursesData = {
    1: {
      id: 1,
      title: 'Web Development Fundamentals',
      subtitle: 'Build modern, responsive websites from scratch',
      description: 'This comprehensive course covers HTML5, CSS3, and responsive design principles. You will learn to create beautiful, functional websites that work on all devices. Master semantic HTML, modern CSS layouts with Flexbox and Grid, and responsive design techniques.',
      duration: '40 hours',
      level: 'Beginner',
      students: 28500,
      rating: 4.8,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'HTML5 semantic elements and structure',
        'CSS3 styling and animations',
        'Flexbox and Grid layouts',
        'Responsive web design with media queries',
        'Mobile-first development approach',
        'Cross-browser compatibility'
      ],
      prerequisites: ['No prior coding experience required', 'Basic computer knowledge'],
      topics: ['HTML5', 'CSS3', 'Flexbox', 'Grid', 'Responsive Design'],
      modules: 10,
      icon: '🌐',
      color: 'from-blue-500 to-cyan-500',
      category: 'Web Development',
      skills: ['HTML5', 'CSS3', 'Responsive Design', 'Web Accessibility']
    },
    2: {
      id: 2,
      title: 'JavaScript Essentials',
      subtitle: 'Master the language of the web',
      description: 'This video course explores JavaScript basics, ES6+ features, asynchronous programming, DOM manipulation, and modern JavaScript development. You will build interactive web applications and understand core programming concepts.',
      duration: '45 hours',
      level: 'Intermediate',
      students: 15600,
      rating: 4.9,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'ES6+ features (let, const, arrow functions)',
        'Asynchronous JavaScript (Promises, Async/Await)',
        'Object-Oriented Programming',
        'DOM manipulation and events',
        'API integration with Fetch and Axios',
        'Modern JavaScript frameworks overview'
      ],
      prerequisites: ['Basic HTML/CSS knowledge', 'Understanding of basic programming concepts'],
      topics: ['ES6', 'Promises', 'Async/Await', 'OOP', 'APIs', 'DOM'],
      modules: 10,
      icon: '🟡',
      color: 'from-yellow-500 to-amber-500',
      category: 'Programming',
      skills: ['JavaScript', 'ES6', 'Async/Await', 'APIs', 'DOM Manipulation']
    },
    3: {
      id: 3,
      title: 'React.js Mastery',
      subtitle: 'Build modern single-page applications',
      description: 'This comprehensive course covers React fundamentals, hooks, state management, routing, and advanced patterns. You will learn to build scalable, performant web applications using the most popular frontend library.',
      duration: '50 hours',
      level: 'Intermediate',
      students: 18900,
      rating: 4.9,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'React components and props',
        'Hooks (useState, useEffect, useContext)',
        'State management with Context API and Redux',
        'React Router for navigation',
        'API integration in React',
        'Performance optimization techniques'
      ],
      prerequisites: ['JavaScript ES6+ knowledge', 'Basic HTML/CSS'],
      topics: ['Components', 'Hooks', 'Redux', 'Routing', 'API Integration'],
      modules: 8,
      icon: '⚛️',
      color: 'from-cyan-500 to-blue-500',
      category: 'Frontend',
      skills: ['React', 'Redux', 'React Router', 'Hooks', 'Context API']
    },
    4: {
      id: 4,
      title: 'Node.js Development',
      subtitle: 'Build scalable backend applications',
      description: 'This course covers Node.js fundamentals, Express.js framework, RESTful API development, database integration, authentication, and deployment. You will build complete backend applications from scratch.',
      duration: '55 hours',
      level: 'Intermediate',
      students: 14200,
      rating: 4.8,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Node.js runtime and module system',
        'Express.js framework and middleware',
        'RESTful API design and implementation',
        'Database integration with MongoDB',
        'Authentication with JWT',
        'Error handling and deployment'
      ],
      prerequisites: ['JavaScript knowledge', 'Basic understanding of web servers'],
      topics: ['Node.js', 'Express', 'REST APIs', 'MongoDB', 'JWT'],
      modules: 10,
      icon: '🟢',
      color: 'from-green-500 to-emerald-500',
      category: 'Backend',
      skills: ['Node.js', 'Express', 'REST APIs', 'MongoDB', 'Authentication']
    },
    5: {
      id: 5,
      title: 'Python Programming',
      subtitle: 'Learn Python from zero to hero',
      description: 'This course covers Python fundamentals, data structures, object-oriented programming, file handling, and modules. You will learn to write clean, efficient Python code for automation, data analysis, and web development.',
      duration: '48 hours',
      level: 'Beginner',
      students: 22400,
      rating: 4.9,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Python syntax and data types',
        'Control flow and functions',
        'Lists, tuples, dictionaries, and sets',
        'File handling and error management',
        'Object-oriented programming',
        'Modules and packages'
      ],
      prerequisites: ['No prior programming experience needed', 'Basic computer skills'],
      topics: ['Python Basics', 'OOP', 'File Handling', 'Modules', 'Data Structures'],
      modules: 10,
      icon: '🐍',
      color: 'from-blue-600 to-indigo-500',
      category: 'Programming',
      skills: ['Python', 'OOP', 'Data Structures', 'File I/O', 'Modules']
    },
    6: {
      id: 6,
      title: 'MongoDB Database',
      subtitle: 'Master NoSQL database development',
      description: 'This course covers MongoDB fundamentals, CRUD operations, aggregation framework, indexing, replication, and sharding. You will learn to design, query, and scale modern NoSQL databases for high-performance applications.',
      duration: '35 hours',
      level: 'Intermediate',
      students: 9800,
      rating: 4.7,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'MongoDB document model and BSON',
        'CRUD operations and query operators',
        'Aggregation pipeline stages',
        'Indexing for performance',
        'Replication and high availability',
        'Sharding for horizontal scaling'
      ],
      prerequisites: ['Basic database concepts', 'JavaScript knowledge helpful'],
      topics: ['CRUD', 'Aggregation', 'Indexing', 'Replication', 'Sharding'],
      modules: 10,
      icon: '🍃',
      color: 'from-green-600 to-teal-500',
      category: 'Database',
      skills: ['MongoDB', 'NoSQL', 'Aggregation', 'Indexing', 'Database Design']
    },
    7: {
      id: 7,
      title: 'Express.js Framework',
      subtitle: 'Build robust web applications with Express',
      description: 'This course covers Express.js middleware, routing, error handling, template engines, security, and database integration. You will build production-ready web applications and RESTful APIs using Express.',
      duration: '38 hours',
      level: 'Intermediate',
      students: 11200,
      rating: 4.8,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Express setup and middleware',
        'Routing and route handlers',
        'Request/response handling',
        'Error handling middleware',
        'Database integration with Mongoose',
        'Security best practices (Helmet, CORS)'
      ],
      prerequisites: ['Node.js basics', 'JavaScript knowledge'],
      topics: ['Middleware', 'Routing', 'Error Handling', 'Security', 'Database'],
      modules: 10,
      icon: '⚡',
      color: 'from-purple-500 to-pink-500',
      category: 'Backend',
      skills: ['Express.js', 'Middleware', 'REST APIs', 'Security', 'Mongoose']
    },
    8: {
      id: 8,
      title: 'RESTful APIs',
      subtitle: 'Design and build professional APIs',
      description: 'This course covers REST API design principles, HTTP methods, status codes, authentication, documentation, and testing. You will learn to design, implement, and document scalable APIs for modern web applications.',
      duration: '32 hours',
      level: 'Intermediate',
      students: 8700,
      rating: 4.8,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'REST architecture principles',
        'HTTP methods and status codes',
        'API authentication and authorization',
        'API documentation with Swagger',
        'API testing with Postman',
        'Performance optimization and caching'
      ],
      prerequisites: ['Basic web development knowledge', 'JavaScript or Python'],
      topics: ['REST', 'HTTP', 'Authentication', 'Documentation', 'Testing'],
      modules: 10,
      icon: '🔌',
      color: 'from-blue-500 to-purple-500',
      category: 'API Development',
      skills: ['REST APIs', 'HTTP', 'Authentication', 'Swagger', 'Postman']
    },
    9: {
      id: 9,
      title: 'Full Stack Project',
      subtitle: 'Build complete web applications from scratch',
      description: 'This comprehensive course guides you through building a full-stack MERN application. You will learn project setup, backend API development, frontend integration, authentication, file uploads, and deployment.',
      duration: '60 hours',
      level: 'Advanced',
      students: 15400,
      rating: 4.9,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Project structure and environment setup',
        'Backend API with Express and MongoDB',
        'Frontend with React and Context API',
        'Authentication and authorization',
        'Real-time features with Socket.io',
        'Deployment to cloud platforms'
      ],
      prerequisites: ['React, Node.js, and MongoDB knowledge'],
      topics: ['MERN', 'Authentication', 'Real-time', 'Deployment', 'File Uploads'],
      modules: 10,
      icon: '🏗️',
      color: 'from-orange-500 to-red-500',
      category: 'Full Stack',
      skills: ['MERN Stack', 'Authentication', 'Socket.io', 'Deployment', 'API Design']
    },
    10: {
      id: 10,
      title: 'Java Programming',
      subtitle: 'Master object-oriented programming with Java',
      description: 'This course covers Java fundamentals, OOP concepts, collections framework, exception handling, multithreading, and file I/O. You will learn to build robust, platform-independent applications using Java.',
      duration: '52 hours',
      level: 'Beginner',
      students: 19800,
      rating: 4.8,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Java syntax and basic programming',
        'Object-oriented programming concepts',
        'Exception handling',
        'Collections Framework (ArrayList, HashMap)',
        'Multithreading and concurrency',
        'File I/O and serialization'
      ],
      prerequisites: ['No prior programming experience needed'],
      topics: ['OOP', 'Collections', 'Exceptions', 'Multithreading', 'File I/O'],
      modules: 10,
      icon: '☕',
      color: 'from-red-600 to-orange-500',
      category: 'Programming',
      skills: ['Java', 'OOP', 'Collections', 'Multithreading', 'File Handling']
    },
    11: {
      id: 11,
      title: 'C Programming',
      subtitle: 'Learn the foundation of modern programming',
      description: 'This course covers C programming fundamentals, pointers, memory management, structures, file handling, and preprocessor directives. You will learn low-level programming concepts essential for system programming.',
      duration: '42 hours',
      level: 'Beginner',
      students: 16700,
      rating: 4.7,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'C syntax and control structures',
        'Functions and arrays',
        'Pointers and memory management',
        'Structures and unions',
        'Dynamic memory allocation',
        'File handling and preprocessing'
      ],
      prerequisites: ['No prior programming experience needed'],
      topics: ['Pointers', 'Memory Management', 'Structures', 'File I/O', 'Preprocessor'],
      modules: 10,
      icon: '🔵',
      color: 'from-blue-500 to-purple-500',
      category: 'Programming',
      skills: ['C Programming', 'Pointers', 'Memory Management', 'File Handling']
    },
    12: {
      id: 12,
      title: 'Artificial Intelligence',
      subtitle: 'Build intelligent systems with AI',
      description: 'This course covers AI fundamentals, search algorithms, knowledge representation, machine learning basics, neural networks, NLP, and generative AI. You will learn to build intelligent applications using modern AI techniques.',
      duration: '65 hours',
      level: 'Advanced',
      students: 12300,
      rating: 4.9,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'AI fundamentals and search algorithms',
        'Knowledge representation and reasoning',
        'Machine learning basics',
        'Neural networks and deep learning',
        'Natural language processing',
        'Generative AI and LLMs'
      ],
      prerequisites: ['Basic programming knowledge', 'Mathematics fundamentals'],
      topics: ['Machine Learning', 'Neural Networks', 'NLP', 'Generative AI', 'Search'],
      modules: 10,
      icon: '🤖',
      color: 'from-purple-600 to-pink-600',
      category: 'Artificial Intelligence',
      skills: ['AI', 'Machine Learning', 'Neural Networks', 'NLP', 'Generative AI']
    },
    13: {
      id: 13,
      title: 'Machine Learning',
      subtitle: 'Learn data-driven prediction and analysis',
      description: 'This course covers ML fundamentals, data preprocessing, regression, classification, clustering, model evaluation, and deployment. You will learn to build predictive models using popular ML libraries.',
      duration: '58 hours',
      level: 'Advanced',
      students: 14600,
      rating: 4.9,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'ML fundamentals and workflows',
        'Data preprocessing and feature engineering',
        'Regression and classification algorithms',
        'Ensemble methods (Random Forest, Boosting)',
        'Clustering and dimensionality reduction',
        'Model deployment and MLOps'
      ],
      prerequisites: ['Python programming', 'Basic statistics'],
      topics: ['Regression', 'Classification', 'Clustering', 'Ensemble', 'MLOps'],
      modules: 10,
      icon: '📈',
      color: 'from-blue-500 to-green-500',
      category: 'Machine Learning',
      skills: ['Python', 'Scikit-learn', 'Pandas', 'Regression', 'Classification']
    },
    14: {
      id: 14,
      title: 'Cyber Security',
      subtitle: 'Protect systems and networks from threats',
      description: 'This course covers security fundamentals, network security, cryptography, web security, authentication, malware analysis, social engineering, and incident response. You will learn to identify and mitigate security threats.',
      duration: '50 hours',
      level: 'Intermediate',
      students: 13500,
      rating: 4.8,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Security fundamentals (CIA Triad)',
        'Network security and firewalls',
        'Cryptography and encryption',
        'Web security (SQLi, XSS, CSRF)',
        'Authentication and MFA',
        'Incident response and forensics'
      ],
      prerequisites: ['Basic networking knowledge', 'Computer literacy'],
      topics: ['Network Security', 'Cryptography', 'Web Security', 'Malware', 'Incident Response'],
      modules: 10,
      icon: '🔒',
      color: 'from-red-600 to-red-800',
      category: 'Security',
      skills: ['Network Security', 'Cryptography', 'Web Security', 'Incident Response']
    },
    15: {
      id: 15,
      title: 'Cloud Computing',
      subtitle: 'Deploy and scale applications in the cloud',
      description: 'This course covers cloud fundamentals, AWS services, compute, storage, networking, databases, DevOps, and cloud economics. You will learn to deploy and manage applications on major cloud platforms.',
      duration: '48 hours',
      level: 'Intermediate',
      students: 10900,
      rating: 4.8,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Cloud fundamentals and service models',
        'AWS core services (EC2, S3, RDS)',
        'Compute and storage services',
        'Networking and security',
        'DevOps in cloud (IaC, CI/CD)',
        'Cloud economics and cost optimization'
      ],
      prerequisites: ['Basic IT knowledge', 'Understanding of servers'],
      topics: ['AWS', 'EC2', 'S3', 'Lambda', 'CloudFormation'],
      modules: 10,
      icon: '☁️',
      color: 'from-sky-500 to-blue-600',
      category: 'Cloud',
      skills: ['AWS', 'EC2', 'S3', 'Lambda', 'CloudFormation', 'Terraform']
    },
    16: {
      id: 16,
      title: 'Software Testing',
      subtitle: 'Ensure quality through comprehensive testing',
      description: 'This course covers testing fundamentals, manual testing, automation, unit testing, integration testing, performance testing, security testing, and CI/CD testing. You will learn to build quality assurance processes.',
      duration: '42 hours',
      level: 'Intermediate',
      students: 8900,
      rating: 4.7,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Testing fundamentals and levels',
        'Manual testing techniques',
        'Automation with Selenium',
        'Unit and integration testing',
        'Performance and security testing',
        'CI/CD testing pipelines'
      ],
      prerequisites: ['Basic programming knowledge'],
      topics: ['Manual Testing', 'Selenium', 'Jest', 'Performance', 'Security'],
      modules: 10,
      icon: '🧪',
      color: 'from-emerald-500 to-teal-500',
      category: 'Testing',
      skills: ['Selenium', 'Jest', 'JMeter', 'Postman', 'Cypress']
    },
    17: {
      id: 17,
      title: 'Mobile App Development',
      subtitle: 'Build cross-platform mobile applications',
      description: 'This course covers mobile development fundamentals, React Native setup, components, navigation, state management, device features, and publishing. You will build and deploy mobile apps for iOS and Android.',
      duration: '55 hours',
      level: 'Intermediate',
      students: 12100,
      rating: 4.8,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Mobile development fundamentals',
        'React Native setup and environment',
        'Components and styling',
        'Navigation and routing',
        'Device features (camera, location)',
        'App store publishing'
      ],
      prerequisites: ['JavaScript knowledge', 'React basics helpful'],
      topics: ['React Native', 'Expo', 'Navigation', 'Device APIs', 'Publishing'],
      modules: 10,
      icon: '📱',
      color: 'from-green-500 to-blue-500',
      category: 'Mobile',
      skills: ['React Native', 'Expo', 'Mobile UI', 'Device APIs', 'App Publishing']
    },
    18: {
      id: 18,
      title: 'UI/UX Design',
      subtitle: 'Create exceptional user experiences',
      description: 'This course covers design fundamentals, user research, information architecture, wireframing, prototyping, visual design, mobile design, accessibility, and design systems. You will learn to create user-centered designs.',
      duration: '45 hours',
      level: 'Beginner',
      students: 17800,
      rating: 4.9,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'Design fundamentals and principles',
        'User research and personas',
        'Information architecture',
        'Wireframing and prototyping',
        'Visual design and typography',
        'Accessibility and design systems'
      ],
      prerequisites: ['No prior design experience needed', 'Creativity and curiosity'],
      topics: ['Wireframing', 'Prototyping', 'User Research', 'Accessibility', 'Figma'],
      modules: 10,
      icon: '🎨',
      color: 'from-pink-500 to-purple-500',
      category: 'Design',
      skills: ['Figma', 'Wireframing', 'Prototyping', 'User Research', 'Accessibility']
    },
    19: {
      id: 19,
      title: 'DevOps Engineering',
      subtitle: 'Automate and streamline software delivery',
      description: 'This course covers DevOps fundamentals, version control, CI/CD pipelines, containerization with Docker, orchestration with Kubernetes, infrastructure as code, monitoring, and cloud DevOps. You will learn to implement DevOps practices.',
      duration: '52 hours',
      level: 'Advanced',
      students: 10300,
      rating: 4.9,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'DevOps fundamentals and culture',
        'Version control with Git',
        'CI/CD pipelines with Jenkins/GitHub Actions',
        'Containerization with Docker',
        'Orchestration with Kubernetes',
        'Infrastructure as Code with Terraform'
      ],
      prerequisites: ['Linux basics', 'Programming experience'],
      topics: ['Docker', 'Kubernetes', 'Jenkins', 'Terraform', 'CI/CD'],
      modules: 10,
      icon: '🚀',
      color: 'from-orange-500 to-yellow-500',
      category: 'DevOps',
      skills: ['Docker', 'Kubernetes', 'Jenkins', 'Terraform', 'Git', 'CI/CD']
    },
    20: {
      id: 20,
      title: 'Full Stack Mastery',
      subtitle: 'Become a complete full stack developer',
      description: 'This comprehensive capstone course covers the entire MERN stack, authentication, real-time features, file uploads, testing, and deployment. You will build and deploy production-ready full stack applications.',
      duration: '70 hours',
      level: 'Advanced',
      students: 16700,
      rating: 4.9,
      language: 'English',
      price: 'Free',
      whatYouWillLearn: [
        'MERN stack architecture',
        'Backend API development',
        'Frontend with React',
        'Authentication and authorization',
        'Real-time features with Socket.io',
        'Testing and deployment'
      ],
      prerequisites: ['React, Node.js, and MongoDB knowledge'],
      topics: ['MERN', 'Authentication', 'Socket.io', 'Deployment', 'Testing'],
      modules: 10,
      icon: '🏆',
      color: 'from-purple-500 to-pink-500',
      category: 'Full Stack',
      skills: ['MongoDB', 'Express', 'React', 'Node.js', 'Socket.io', 'Deployment']
    }
  };

  // Check if exam passed - simplified and more reliable
  const checkExamStatus = () => {
    try {
      const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
      const userResults = examResults.filter(r => 
        r.userId === user?.id && r.courseId === parseInt(courseId)
      );
      
      const passed = userResults.some(r => r.passed === true);
      const latest = userResults.sort((a, b) => b.timestamp - a.timestamp)[0];
      
      return { passed, latest };
    } catch (error) {
      console.error('Error checking exam:', error);
      return { passed: false, latest: null };
    }
  };

  // Get course data from admin updates or fallback to default
  const getCourseData = () => {
    // First try to get admin-updated course data
    const adminCoursesData = localStorage.getItem('admin_courses_data');
    if (adminCoursesData) {
      try {
        const allCourses = JSON.parse(adminCoursesData);
        const adminCourse = allCourses[parseInt(courseId)];
        if (adminCourse && adminCourse.title) {
          console.log('Using admin-updated course data for course:', courseId);
          // Ensure all required fields exist with defaults
          return {
            id: parseInt(courseId),
            title: adminCourse.title || defaultCoursesData[parseInt(courseId)]?.title || `Course ${courseId}`,
            subtitle: adminCourse.subtitle || defaultCoursesData[parseInt(courseId)]?.subtitle || 'Learn new skills',
            description: adminCourse.description || defaultCoursesData[parseInt(courseId)]?.description || 'Comprehensive course content',
            icon: adminCourse.icon || defaultCoursesData[parseInt(courseId)]?.icon || '📚',
            color: adminCourse.color || defaultCoursesData[parseInt(courseId)]?.color || 'from-purple-500 to-pink-500',
            modules: adminCourse.modules?.length || defaultCoursesData[parseInt(courseId)]?.modules || 10,
            category: adminCourse.category || defaultCoursesData[parseInt(courseId)]?.category || 'General',
            level: adminCourse.level || defaultCoursesData[parseInt(courseId)]?.level || 'Intermediate',
            duration: adminCourse.duration || defaultCoursesData[parseInt(courseId)]?.duration || '40 hours',
            language: defaultCoursesData[parseInt(courseId)]?.language || 'English',
            skills: adminCourse.skills || defaultCoursesData[parseInt(courseId)]?.skills || ['Programming', 'Development'],
            whatYouWillLearn: adminCourse.whatYouWillLearn || defaultCoursesData[parseInt(courseId)]?.whatYouWillLearn || ['Learn core concepts', 'Build projects', 'Master skills']
          };
        }
      } catch (e) {
        console.error('Error parsing admin courses data:', e);
      }
    }
    // Fallback to default data
    const defaultData = defaultCoursesData[parseInt(courseId)];
    if (defaultData) {
      return defaultData;
    }
    // Return generic course if not found
    return {
      id: parseInt(courseId),
      title: `Course ${courseId}`,
      subtitle: 'Expand your knowledge',
      description: 'This course provides comprehensive learning materials.',
      icon: '📚',
      color: 'from-purple-500 to-pink-500',
      modules: 10,
      category: 'General',
      level: 'Beginner',
      duration: '40 hours',
      language: 'English',
      skills: ['Learning', 'Development'],
      whatYouWillLearn: ['Course content', 'Practical skills', 'Knowledge assessment']
    };
  };

  // Load student progress from localStorage
  const loadStudentProgress = () => {
    if (!user?.id) return [];
    
    const savedModules = JSON.parse(localStorage.getItem(`course_${courseId}_completed_modules_${user.id}`) || '[]');
    console.log(`Loaded progress for course ${courseId}, user ${user.id}:`, savedModules);
    return savedModules;
  };

  // Load all data
  const loadData = () => {
    const data = getCourseData();
    setCourseData(data);
    
    const savedModules = loadStudentProgress();
    setCompletedModules(savedModules);
    
    // Calculate progress based on dynamic module count
    const totalModules = data.modules || 10;
    const calculatedProgress = (savedModules.length / totalModules) * 100;
    setProgress(calculatedProgress);
    
    const examStatus = checkExamStatus();
    setIsExamPassed(examStatus.passed);
    setExamResult(examStatus.latest);
    
    setLoading(false);
  };

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/');
      return;
    }
    loadData();
  }, [courseId, user, navigate]);

  // Auto refresh when page gets focus (after returning from exam)
  useEffect(() => {
    const handleFocus = () => {
      console.log('Page focused - refreshing data');
      const examStatus = checkExamStatus();
      setIsExamPassed(examStatus.passed);
      setExamResult(examStatus.latest);
      
      // Reload progress from localStorage
      const savedModules = loadStudentProgress();
      setCompletedModules(savedModules);
      if (courseData) {
        const totalModules = courseData.modules || 10;
        setProgress((savedModules.length / totalModules) * 100);
      }
      setRefreshKey(prev => prev + 1);
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [courseId, user, courseData]);

  // Auto refresh on storage changes (admin updates or reset events)
  useEffect(() => {
    const handleStorageChange = (e) => {
      console.log('Storage changed:', e.key);
      
      if (e.key === 'exam_results') {
        const examStatus = checkExamStatus();
        setIsExamPassed(examStatus.passed);
        setExamResult(examStatus.latest);
        setRefreshKey(prev => prev + 1);
      }
      
      if (e.key === 'admin_courses_data') {
        toast.info('Course content updated by admin. Refreshing...', { duration: 3000 });
        loadData();
        setRefreshKey(prev => prev + 1);
      }
      
      // Check if this is a progress reset for current course
      if (e.key?.startsWith(`course_${courseId}_completed_modules_${user?.id}`)) {
        console.log('Progress reset detected for current course');
        const savedModules = loadStudentProgress();
        setCompletedModules(savedModules);
        if (courseData) {
          const totalModules = courseData.modules || 10;
          setProgress((savedModules.length / totalModules) * 100);
        }
        toast.info('Course progress has been reset by admin', { duration: 3000 });
        setRefreshKey(prev => prev + 1);
      }
    };
    
    // Listen for custom reset events
    const handleCustomReset = (e) => {
      console.log('Custom reset event:', e.detail);
      if (e.detail?.studentId === user?.id && e.detail?.courseId === parseInt(courseId)) {
        toast.info('This course has been reset by admin', { duration: 3000 });
        const savedModules = loadStudentProgress();
        setCompletedModules(savedModules);
        if (courseData) {
          const totalModules = courseData.modules || 10;
          setProgress((savedModules.length / totalModules) * 100);
        }
        const examStatus = checkExamStatus();
        setIsExamPassed(examStatus.passed);
        setExamResult(examStatus.latest);
        setRefreshKey(prev => prev + 1);
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('courseProgressReset', handleCustomReset);
    window.addEventListener('allProgressReset', handleCustomReset);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('courseProgressReset', handleCustomReset);
      window.removeEventListener('allProgressReset', handleCustomReset);
    };
  }, [courseId, user, courseData]);

  const handleStartCourse = () => {
    navigate(`/course-content/${courseId}`);
  };

  const handleTakeCertification = () => {
    const totalModules = courseData?.modules || 10;
    if (completedModules.length === totalModules) {
      navigate(`/final-exam/${courseId}`);
    } else {
      alert(`Please complete all ${totalModules} modules before taking the certification exam.`);
    }
  };

  const handleContinueLearning = () => {
    navigate(`/course-content/${courseId}`);
  };

  const viewFullCertificate = () => {
    setShowFullCertificate(true);
  };

  const downloadCertificate = () => {
    const result = examResult;
    if (!result) return;
    
    const cert = {
      studentName: user.name,
      courseId: courseId,
      courseTitle: courseData.title,
      score: result.score,
      total: result.total,
      percentage: result.percentage,
      date: new Date().toLocaleDateString(),
      certificateId: 'NEXUS-' + Date.now().toString(36).toUpperCase()
    };
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Certificate of Completion - ${cert.studentName}</title>
          <meta charset="utf-8">
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Georgia', 'Times New Roman', serif;
              background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 40px;
            }
            .certificate-wrapper {
              background: white;
              border-radius: 20px;
              box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
              max-width: 900px;
              width: 100%;
              overflow: hidden;
            }
            .certificate {
              padding: 50px;
              text-align: center;
              position: relative;
              background: white;
            }
            .certificate::before {
              content: '';
              position: absolute;
              top: 20px;
              left: 20px;
              right: 20px;
              bottom: 20px;
              border: 2px solid #d4af37;
              border-radius: 10px;
              pointer-events: none;
            }
            .certificate-icon { font-size: 80px; margin-bottom: 20px; }
            h1 { font-size: 42px; color: #2c3e50; margin-bottom: 20px; letter-spacing: 2px; }
            .subtitle { color: #7f8c8d; font-size: 18px; margin-bottom: 30px; font-style: italic; }
            .student-name { font-size: 36px; color: #2c3e50; font-weight: bold; margin: 30px 0; padding: 15px; background: linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%); border-radius: 15px; }
            .course-name { font-size: 24px; color: #8b5cf6; margin: 20px 0; font-weight: bold; }
            .score { font-size: 48px; color: #27ae60; font-weight: bold; margin: 20px 0; }
            .percentage { font-size: 18px; color: #7f8c8d; }
            .date { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ecf0f1; color: #95a5a6; }
            .certificate-id { margin-top: 10px; font-size: 11px; color: #bdc3c7; }
            @media print { body { background: white; padding: 0; } .certificate-wrapper { box-shadow: none; } }
          </style>
        </head>
        <body>
          <div class="certificate-wrapper">
            <div class="certificate">
              <div class="certificate-icon">🎓</div>
              <h1>CERTIFICATE OF COMPLETION</h1>
              <div class="subtitle">This certificate is proudly presented to</div>
              <div class="student-name">${cert.studentName}</div>
              <div class="subtitle">for successfully completing the course</div>
              <div class="course-name">${cert.courseTitle}</div>
              <div class="subtitle">with an outstanding score of</div>
              <div class="score">${cert.score}/${cert.total}</div>
              <div class="percentage">(${cert.percentage.toFixed(1)}%)</div>
              <div class="date">Date: ${cert.date}</div>
              <div class="certificate-id">Certificate ID: ${cert.certificateId}</div>
            </div>
          </div>
          <script>
            window.onload = function() {
              setTimeout(() => {
                window.print();
                setTimeout(() => window.close(), 500);
              }, 500);
            };
          <\/script>
        </body>
      </html>
    `;
    
    const win = window.open('', '_blank');
    win.document.write(htmlContent);
    win.document.close();
  };

  if (loading || !courseData) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div style={{ color: 'var(--text-primary)' }}>Loading course details...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Hero Section with Navbar */}
      <div className="sticky top-0 z-50" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
        <div className="container mx-auto px-6 py-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <button 
                onClick={() => navigate('/courses')} 
                className="p-2 rounded-lg transition hover:scale-105"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
              >
                <i className="fas fa-arrow-left"></i>
              </button>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 bg-gradient-to-r ${courseData.color} rounded-lg flex items-center justify-center`}>
                  <span className="text-white text-sm">{courseData.icon}</span>
                </div>
                <h1 className="text-lg font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{courseData.title}</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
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
              
              {/* Action Button */}
              {isExamPassed ? (
                <div className="px-4 py-2 bg-green-500 rounded-lg text-white text-sm font-semibold">
                  <i className="fas fa-certificate mr-2"></i>Certified
                </div>
              ) : (
                <>
                  {progress === 100 && (
                    <button
                      onClick={handleTakeCertification}
                      className="px-4 py-2 bg-red-500 rounded-lg text-white text-sm font-semibold transition hover:bg-red-600"
                    >
                      Take Certification
                    </button>
                  )}
                  {progress > 0 && progress < 100 && (
                    <button
                      onClick={handleContinueLearning}
                      className="px-4 py-2 bg-purple-500 rounded-lg text-white text-sm font-semibold transition hover:bg-purple-600"
                    >
                      Continue ({Math.round(progress)}%)
                    </button>
                  )}
                  {progress === 0 && (
                    <button
                      onClick={handleStartCourse}
                      className="px-4 py-2 bg-green-500 rounded-lg text-white text-sm font-semibold transition hover:bg-green-600"
                    >
                      Start Course
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="flex-1">
            {/* Course Info Card */}
            <div className="mb-6 p-6 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>{courseData.title}</h1>
              <p className="text-sm mb-3" style={{ color: 'var(--text-tertiary)' }}>{courseData.subtitle}</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{courseData.description}</p>
            </div>

            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Learning Progress</h2>
              <div className="p-4 rounded-lg" style={{ background: 'var(--bg-tertiary)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Status:</span>
                  {isExamPassed ? (
                    <span className="text-green-400 font-semibold">Certified</span>
                  ) : progress > 0 ? (
                    <span className="text-yellow-400 font-semibold">In Progress</span>
                  ) : (
                    <span className="text-gray-400 font-semibold">Not Started</span>
                  )}
                </div>
                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span style={{ color: 'var(--text-secondary)' }}>Course Progress</span>
                    <span className="text-purple-400">{Math.round(progress)}%</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                    <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <i className="fas fa-check-circle text-purple-400"></i>
                  <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Completed Modules: {completedModules.length} / {courseData.modules}</span>
                </div>
                
                {/* Completion Certificate Card - Shows when exam is passed */}
                {isExamPassed && examResult && (
                  <div className="mt-4 p-4 rounded-lg bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 dark:from-green-900/20 dark:to-emerald-900/20 dark:border-green-800">
                    <div className="flex items-center gap-3 mb-3">
                      <i className="fas fa-certificate text-2xl text-green-600 dark:text-green-400"></i>
                      <h3 className="font-semibold text-green-800 dark:text-green-300">Completion Certificate</h3>
                    </div>
                    <p className="text-sm text-green-700 dark:text-green-400 mb-3">
                      You have successfully completed this course with a score of {examResult.score}/{examResult.total} ({examResult.percentage.toFixed(1)}%).
                    </p>
                    <div className="flex gap-3">
                      <button
                        onClick={viewFullCertificate}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg text-white text-sm font-semibold transition"
                      >
                        <i className="fas fa-eye mr-2"></i>View Certificate
                      </button>
                      <button
                        onClick={downloadCertificate}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white text-sm font-semibold transition"
                      >
                        <i className="fas fa-download mr-2"></i>Download PDF
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-2 mt-3">
                  <i className="fas fa-certificate text-purple-400"></i>
                  <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Completion Certificate</span>
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                  {isExamPassed ? '✓ Certificate earned! You can view or download it above.' : 'You can earn a certificate on completing this content'}
                </p>
              </div>
            </div>

            <div className="flex gap-6 border-b mb-6" style={{ borderColor: 'var(--border)' }}>
              {['Overview', 'Contents'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`pb-3 font-medium transition ${activeTab === tab.toLowerCase() ? 'border-b-2 border-purple-500 text-purple-500' : ''}`}
                  style={{ color: activeTab === tab.toLowerCase() ? 'var(--gradient-start)' : 'var(--text-secondary)' }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>What you will learn</h3>
                  <div className="grid md:grid-cols-2 gap-2">
                    {courseData.whatYouWillLearn.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <i className="fas fa-check-circle text-green-500 text-sm"></i>
                        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'contents' && (
              <div>
                <div className="space-y-2">
                  {[...Array(courseData.modules)].map((_, idx) => {
                    const isCompleted = completedModules.includes(idx);
                    return (
                      <div key={idx} className="p-3 rounded-lg flex items-center justify-between" style={{ background: 'var(--bg-tertiary)' }}>
                        <div className="flex items-center gap-3">
                          {isCompleted ? (
                            <i className="fas fa-check-circle text-green-400"></i>
                          ) : (
                            <div className="w-2 h-2 rounded-full" style={{ background: 'var(--text-tertiary)' }}></div>
                          )}
                          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Module {idx + 1}</span>
                          <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>3 topics</span>
                        </div>
                        {isCompleted && (
                          <span className="text-xs text-green-400">Completed</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:w-80">
            <div className="sticky top-24">
              <div className="rounded-xl p-5 mb-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <h3 className="font-semibold mb-4 pb-2 border-b" style={{ color: 'var(--text-primary)', borderColor: 'var(--border)' }}>Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between"><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Certification</span><span className="text-sm font-medium text-green-400">Yes</span></div>
                  <div className="flex justify-between"><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Duration</span><span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{courseData.duration}</span></div>
                  <div className="flex justify-between"><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Level</span><span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{courseData.level}</span></div>
                  <div className="flex justify-between"><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Language</span><span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{courseData.language}</span></div>
                  <div className="flex justify-between"><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Price</span><span className="text-sm font-medium text-green-400">Free</span></div>
                  <div className="flex justify-between"><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Modules</span><span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{courseData.modules} modules</span></div>
                  <div className="flex justify-between"><span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Category</span><span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{courseData.category}</span></div>
                </div>
              </div>

              <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <h3 className="font-semibold mb-3 pb-2 border-b" style={{ color: 'var(--text-primary)', borderColor: 'var(--border)' }}>Skills you will gain</h3>
                <div className="flex flex-wrap gap-2">
                  {courseData.skills.map((skill, idx) => (
                    <span key={idx} className="px-2 py-1 rounded-full text-xs bg-purple-500/20 text-purple-400">{skill}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Certificate Modal */}
      {showFullCertificate && examResult && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-8">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="text-center border-2 border-dashed border-purple-300 p-6 rounded-xl">
              <i className="fas fa-certificate text-6xl text-yellow-500 mb-4"></i>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Certificate of Completion</h1>
              <p className="text-gray-600 mb-6">This certificate is proudly presented to</p>
              <h2 className="text-2xl font-bold text-purple-600 mb-4">{user?.name}</h2>
              <p className="text-gray-600 mb-4">for successfully completing the course</p>
              <h3 className="text-xl font-bold text-gray-800 mb-4">{courseData.title}</h3>
              <p className="text-gray-600 mb-4">with an outstanding score of</p>
              <p className="text-5xl font-bold text-green-600 mb-4">{examResult.score}/{examResult.total}</p>
              <p className="text-gray-500 mb-4">({examResult.percentage.toFixed(1)}%)</p>
              <p className="text-gray-500 mt-8">Date: {new Date().toLocaleDateString()}</p>
              <p className="text-gray-400 text-sm mt-2">Certificate ID: NEXUS-{Date.now().toString(36).toUpperCase()}</p>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={downloadCertificate} className="flex-1 px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold">
                <i className="fas fa-download mr-2"></i>Download PDF
              </button>
              <button onClick={() => setShowFullCertificate(false)} className="flex-1 px-6 py-2 bg-gray-300 rounded-lg">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseOverview;