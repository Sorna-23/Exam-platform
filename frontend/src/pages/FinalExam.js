import React, { useState, useEffect, useRef, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import { useTheme } from '../context/ThemeContext';
import courseContentData from '../data/courseContentData';
import toast from 'react-hot-toast';

const FinalExam = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { isDark, toggleTheme } = useTheme();

  // Exam states
  const [step, setStep] = useState('rules');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(1800);
  const [warnings, setWarnings] = useState(0);
  const [examDisqualified, setExamDisqualified] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [examQuestions, setExamQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [voiceActive, setVoiceActive] = useState(false);
  const [faceDetected, setFaceDetected] = useState(true);
  const [faceCount, setFaceCount] = useState(1);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerInterval = useRef(null);
  const voiceDetectionInterval = useRef(null);
  const faceDetectionInterval = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const canvasRef = useRef(null);
  
  // Tracking
  const consecutiveSpeechRef = useRef(0);
  const consecutiveNoFaceRef = useRef(0);
  const consecutiveMultipleFacesRef = useRef(0);
  const tabSwitchCountRef = useRef(0);
  const lastFaceCheckRef = useRef(Date.now());

  // Helper function to generate meaningful incorrect options based on topic
  const generateMeaningfulOptions = (topicName, definition, courseTitle) => {
    const incorrectOptions = [];

    const relatedConcepts = {
      'HTML': 'A styling language for web pages',
      'CSS': 'A programming language for web interactivity',
      'JavaScript': 'A markup language for structure',
      'React': 'A database management system',
      'Node.js': 'A frontend framework for building user interfaces',
      'Express': 'A database ORM tool',
      'MongoDB': 'A relational database system with tables',
      'Python': 'A compiled programming language',
      'Java': 'A scripting language interpreted at runtime',
      'C': 'An object-oriented language with classes',
      'API': 'A user interface library',
      'REST': 'A database query language',
      'JWT': 'An encryption algorithm for data',
      'Docker': 'A virtual machine that emulates hardware',
      'Kubernetes': 'A container runtime like Docker',
      'Git': 'A build tool for compiling code',
      'Redux': 'A routing library for navigation',
      'GraphQL': 'A REST API framework',
      'TypeScript': 'A CSS preprocessor',
      'Sass': 'A JavaScript framework',
      'Form Validation': 'Form submission handling',
      'Responsive Design': 'Designing for a single device',
      'Flexbox': 'A database query language',
      'Closure': 'A loop that repeats code',
      'Promise': 'A synchronous operation that blocks code',
      'Component': 'A database table structure',
      'Props': 'Internal component state that can change',
      'State': 'External data passed to a component',
      'Middleware': 'A database connection layer',
      'Authentication': 'User authorization for permissions',
      'Authorization': 'User identity verification'
    };

    let relatedFound = false;
    for (const [key, value] of Object.entries(relatedConcepts)) {
      if (topicName.includes(key)) {
        incorrectOptions.push(value);
        relatedFound = true;
        break;
      }
    }

    if (!relatedFound) {
      incorrectOptions.push(`A completely different concept in web development`);
    }

    const wrongApplications = {
      'HTML': 'Creating database schemas for applications',
      'CSS': 'Implementing server-side business logic',
      'JavaScript': 'Styling HTML elements and animations',
      'React': 'Managing server-side databases and queries',
      'Node.js': 'Rendering UI components in the browser',
      'Express': 'Creating mobile applications for iOS',
      'MongoDB': 'Processing form data on the client side',
      'API': 'Compiling source code into machine code',
      'REST': 'Creating desktop applications with GUI',
      'JWT': 'Hashing passwords for secure storage',
      'Docker': 'Compiling applications for deployment',
      'Git': 'Testing application performance metrics',
      'Redux': 'Making HTTP requests to servers',
      'GraphQL': 'Creating UI components in React',
      'Form Validation': 'Styling form elements with CSS',
      'Responsive Design': 'Creating animations and transitions',
      'Flexbox': 'Creating 3D graphics and animations'
    };

    let wrongAppFound = false;
    for (const [key, value] of Object.entries(wrongApplications)) {
      if (topicName.includes(key)) {
        incorrectOptions.push(value);
        wrongAppFound = true;
        break;
      }
    }

    if (!wrongAppFound) {
      incorrectOptions.push(`A tool used for a different purpose in development`);
    }

    const misconceptions = {
      'HTML': 'HTML is a programming language that can perform calculations',
      'CSS': 'CSS can be used to create server-side applications',
      'JavaScript': 'JavaScript is only used for frontend styling',
      'React': 'React is a full-stack framework with built-in database',
      'Node.js': 'Node.js runs in the browser like JavaScript',
      'Express': 'Express is a frontend framework for UI components',
      'MongoDB': 'MongoDB uses SQL for complex queries',
      'API': 'API stands for Apple Programming Interface',
      'REST': 'REST is a protocol like SOAP that requires XML',
      'JWT': 'JWT tokens can be decoded without any verification',
      'Docker': 'Docker is a programming language',
      'Git': 'Git is the same as GitHub',
      'Form Validation': 'Form validation is only for visual styling',
      'Responsive Design': 'Responsive design means creating separate mobile apps',
      'Flexbox': 'Flexbox is only for vertical centering'
    };

    let misFound = false;
    for (const [key, value] of Object.entries(misconceptions)) {
      if (topicName.includes(key)) {
        incorrectOptions.push(value);
        misFound = true;
        break;
      }
    }

    if (!misFound && incorrectOptions.length < 3) {
      incorrectOptions.push(`${topicName} is only important in specific situations and rarely used`);
    }

    while (incorrectOptions.length < 3) {
      incorrectOptions.push(`An unrelated concept that sounds similar to ${topicName}`);
    }

    return incorrectOptions.slice(0, 3);
  };

  // Helper function to get course data (admin-updated or default)
  const getCourseData = () => {
    const courseIdNum = parseInt(courseId);
    const adminCoursesData = localStorage.getItem('admin_courses_data');

    if (adminCoursesData) {
      try {
        const allCourses = JSON.parse(adminCoursesData);
        const adminCourse = allCourses[courseIdNum];
        if (adminCourse && adminCourse.modules && adminCourse.modules.length > 0) {
          console.log('Using admin-updated course data for exam');
          return { ...adminCourse, id: courseIdNum };
        }
      } catch (e) {
        console.error('Error parsing admin courses data:', e);
      }
    }

    const specificCourse = courseContentData[courseIdNum];
    if (specificCourse) {
      console.log('Using course data for course ID:', courseIdNum, specificCourse.title);
      return { ...specificCourse, id: courseIdNum };
    }

    return null;
  };

  // Generate questions ONLY from the specific course's modules and definitions
  const generateQuestionsFromCurrentCourse = () => {
    const course = getCourseData();
    const questions = [];
    const usedTexts = new Set();
    const currentCourseId = parseInt(courseId);

    console.log(`Generating questions for Course ${currentCourseId}: ${course?.title}`);

    if (!course) {
      console.log('No course data found for ID:', currentCourseId);
      return [];
    }

    if (!course.modules || course.modules.length === 0) {
      console.log('No modules found for course:', course.title);
      return [];
    }

    course.modules.forEach((module) => {
      if (!module.topics || module.topics.length === 0) return;

      module.topics.forEach((topic) => {
        const topicName = typeof topic === 'string' ? topic : topic.name;
        const definition = typeof topic === 'object' && topic.definition ? topic.definition : null;

        if (definition && definition.trim().length > 10) {
          const questionText = `What is ${topicName}?`;
          if (!usedTexts.has(questionText)) {
            usedTexts.add(questionText);

            const incorrectOptions = generateMeaningfulOptions(topicName, definition, course.title);
            const correctAnswer = definition.length > 150 ? definition.substring(0, 150) + '...' : definition;
            const options = [correctAnswer, ...incorrectOptions];

            for (let i = options.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [options[i], options[j]] = [options[j], options[i]];
            }

            const correctIndex = options.findIndex(opt => opt === correctAnswer);

            questions.push({
              text: questionText,
              options: options,
              correct: correctIndex,
              fromTopic: topicName,
              fromModule: module.title,
              courseId: currentCourseId
            });
          }
        } else {
          const questionText = `What is the main purpose of ${topicName}?`;
          if (!usedTexts.has(questionText)) {
            usedTexts.add(questionText);

            const correctAnswer = `To understand and apply ${topicName.toLowerCase()} effectively`;
            const options = [
              correctAnswer,
              `To learn basic programming syntax`,
              `To set up development environment`,
              `To debug and test existing code`
            ];

            for (let i = options.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [options[i], options[j]] = [options[j], options[i]];
            }

            const correctIndex = options.findIndex(opt => opt === correctAnswer);

            questions.push({
              text: questionText,
              options: options,
              correct: correctIndex,
              fromTopic: topicName,
              fromModule: module.title,
              courseId: currentCourseId
            });
          }
        }
      });
    });

    if (questions.length < 15 && course.modules.length > 0) {
      course.modules.forEach((module) => {
        if (questions.length >= 30) return;

        const moduleQuestionText = `What will you learn in "${module.title}"?`;
        if (!usedTexts.has(moduleQuestionText)) {
          usedTexts.add(moduleQuestionText);

          const correctAnswer = `Understanding ${module.title.toLowerCase()} and its practical applications`;
          const options = [
            correctAnswer,
            `Learning basic programming concepts`,
            `Setting up development environment`,
            `Debugging and testing code`
          ];

          for (let i = options.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [options[i], options[j]] = [options[j], options[i]];
          }

          const correctIndex = options.findIndex(opt => opt === correctAnswer);

          questions.push({
            text: moduleQuestionText,
            options: options,
            correct: correctIndex,
            fromModule: module.title,
            courseId: currentCourseId
          });
        }
      });
    }

    console.log(`Generated ${questions.length} unique questions from Course ${currentCourseId}: ${course.title}`);

    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }

    return questions.slice(0, 30);
  };

  // Static question banks for each specific course (as fallback)
  const getStaticQuestionsForCourse = () => {
    const courseIdNum = parseInt(courseId);

    const staticBanks = {
      1: [
        { text: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Hyper Transfer Markup Language', 'Home Tool Markup Language'], correct: 0 },
        { text: 'Which tag is used for the main heading?', options: ['<h1>', '<head>', '<header>', '<heading>'], correct: 0 },
        { text: 'What is the correct HTML element for inserting a line break?', options: ['<br>', '<lb>', '<break>', '<newline>'], correct: 0 },
        { text: 'Which CSS property changes text color?', options: ['text-color', 'color', 'font-color', 'foreground'], correct: 1 },
        { text: 'What does CSS stand for?', options: ['Creative Style Sheets', 'Cascading Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'], correct: 1 },
        { text: 'Which CSS property controls spacing OUTSIDE an element?', options: ['padding', 'margin', 'border', 'spacing'], correct: 1 },
        { text: 'What is responsive web design?', options: ['Design for one device', 'Design that adapts to screen size', 'Design with only text', 'Design without images'], correct: 1 }
      ]
    };

    if (staticBanks[courseIdNum]) {
      console.log(`Using static question bank for Course ${courseIdNum}`);
      let questions = [...staticBanks[courseIdNum]];
      for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
      }
      return questions;
    }

    return null;
  };

  // Main function to get questions
  const getQuestionsForCourse = () => {
    const currentCourseId = parseInt(courseId);
    console.log(`=== Generating questions for Course ${currentCourseId} only ===`);

    const courseQuestions = generateQuestionsFromCurrentCourse();

    if (courseQuestions.length >= 10) {
      console.log(`✅ Using ${courseQuestions.length} questions generated from Course ${currentCourseId} modules and definitions`);
      return courseQuestions;
    }

    const staticQuestions = getStaticQuestionsForCourse();
    if (staticQuestions && staticQuestions.length > 0) {
      console.log(`✅ Using static question bank for Course ${currentCourseId}`);
      return staticQuestions;
    }

    console.log(`⚠️ No questions available for Course ${currentCourseId}`);
    toast.error(`No exam questions available for this course. Please contact admin.`);
    return [];
  };

  // ============ REAL-TIME FACE DETECTION (Every Second) ============
  
  const detectFace = () => {
    if (!videoRef.current || !videoRef.current.videoWidth || !videoRef.current.videoHeight) {
      return { hasFace: true, faceCount: 1 };
    }
    
    try {
      // Create canvas for analysis
      const canvas = canvasRef.current || document.createElement('canvas');
      canvasRef.current = canvas;
      const ctx = canvas.getContext('2d');
      const width = videoRef.current.videoWidth;
      const height = videoRef.current.videoHeight;
      
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(videoRef.current, 0, 0, width, height);
      
      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      
      // Analyze multiple regions for face detection
      const centerX = width / 2;
      const centerY = height / 2;
      const scanWidth = width * 0.6;
      const scanHeight = height * 0.5;
      const startX = centerX - scanWidth / 2;
      const startY = centerY - scanHeight / 2;
      const endX = centerX + scanWidth / 2;
      const endY = centerY + scanHeight / 2;
      
      let skinPixels = 0;
      let totalPixels = 0;
      let faceRegions = [];
      
      // Scan for skin tones
      for (let y = Math.max(0, startY); y < Math.min(height, endY); y += 4) {
        for (let x = Math.max(0, startX); x < Math.min(width, endX); x += 4) {
          const idx = (Math.floor(y) * width + Math.floor(x)) * 4;
          if (idx >= 0 && idx + 2 < data.length) {
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            
            // Enhanced skin detection
            const isSkin = (r > 60 && g > 40 && b > 20 && r > g && r > b && (r - g) > 15) ||
                          (r > 80 && g > 50 && b > 30 && Math.abs(r - g) > 20);
            
            if (isSkin) {
              skinPixels++;
              faceRegions.push({ x, y });
            }
            totalPixels++;
          }
        }
      }
      
      const skinPercentage = totalPixels > 0 ? (skinPixels / totalPixels) * 100 : 0;
      const hasFace = skinPercentage > 1.5;
      
      // Detect multiple faces by clustering
      let detectedFaceCount = 1;
      if (faceRegions.length > 0 && hasFace) {
        const clusters = [];
        faceRegions.forEach(region => {
          let added = false;
          for (let cluster of clusters) {
            const dist = Math.hypot(cluster.x - region.x, cluster.y - region.y);
            if (dist < 70) {
              cluster.count++;
              added = true;
              break;
            }
          }
          if (!added) {
            clusters.push({ ...region, count: 1 });
          }
        });
        detectedFaceCount = clusters.filter(c => c.count > 10).length;
        if (detectedFaceCount === 0) detectedFaceCount = 1;
      }
      
      return { hasFace, faceCount: detectedFaceCount, skinPercentage };
      
    } catch (error) {
      console.error('Face detection error:', error);
      return { hasFace: true, faceCount: 1 };
    }
  };

  // Start real-time face detection (every second)
  const startFaceDetection = () => {
    if (faceDetectionInterval.current) clearInterval(faceDetectionInterval.current);
    
    faceDetectionInterval.current = setInterval(() => {
      const detection = detectFace();
      
      setFaceDetected(detection.hasFace);
      setFaceCount(detection.faceCount);
      
      // Log detection status (for debugging)
      if (Math.random() < 0.1) {
        console.log(`Face Detection: HasFace=${detection.hasFace}, FaceCount=${detection.faceCount}, Skin=${detection.skinPercentage?.toFixed(1)}%`);
      }
      
      // Check for no face
      if (!detection.hasFace) {
        consecutiveNoFaceRef.current++;
        if (consecutiveNoFaceRef.current >= 3) { // After 3 seconds of no face
          setWarnings(prev => {
            const newWarnings = prev + 1;
            toast.error(`⚠️ No face detected! Please look at the camera. Warning ${newWarnings}/5`, { 
              duration: 3000,
              icon: '👤'
            });
            if (newWarnings >= 5) disqualifyExam();
            return newWarnings;
          });
          consecutiveNoFaceRef.current = 0;
        }
      } else {
        consecutiveNoFaceRef.current = Math.max(0, consecutiveNoFaceRef.current - 1);
      }
      
      // Check for multiple faces
      if (detection.faceCount > 1) {
        consecutiveMultipleFacesRef.current++;
        if (consecutiveMultipleFacesRef.current >= 2) {
          setWarnings(prev => {
            const newWarnings = prev + 1;
            toast.error(`⚠️ ${detection.faceCount} faces detected! Only you should be visible. Warning ${newWarnings}/5`, { 
              duration: 3000,
              icon: '👥'
            });
            if (newWarnings >= 5) disqualifyExam();
            return newWarnings;
          });
          consecutiveMultipleFacesRef.current = 0;
        }
      } else {
        consecutiveMultipleFacesRef.current = Math.max(0, consecutiveMultipleFacesRef.current - 1);
      }
      
    }, 1000); // Check every second
  };

  // Voice detection function
  const detectVoice = () => {
    if (!analyserRef.current) return 0;
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    return sum / dataArray.length;
  };

  // Start voice detection
  const startVoiceDetection = async () => {
    if (!streamRef.current) return;
    
    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContextRef.current.createMediaStreamSource(streamRef.current);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);
      
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      
      voiceDetectionInterval.current = setInterval(() => {
        const voiceLevel = detectVoice();
        
        if (voiceLevel > 45) {
          consecutiveSpeechRef.current++;
          if (consecutiveSpeechRef.current >= 2) {
            setWarnings(prev => {
              const newWarnings = prev + 1;
              toast.warning(`⚠️ Speaking detected during exam! Warning ${newWarnings}/5`, { duration: 3000 });
              if (newWarnings >= 5) disqualifyExam();
              return newWarnings;
            });
            consecutiveSpeechRef.current = 0;
          }
        } else {
          consecutiveSpeechRef.current = Math.max(0, consecutiveSpeechRef.current - 1);
        }
      }, 1500);
      
      setVoiceActive(true);
    } catch (error) {
      console.error('Voice detection error:', error);
    }
  };

  // Listen for admin updates
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'admin_courses_data') {
        toast.info('Exam questions updated. Refreshing...', { duration: 3000 });
        const questions = getQuestionsForCourse();
        if (questions.length === 0) {
          toast.error('No questions available for this course.', { duration: 5000 });
          navigate(`/course/${courseId}`);
          return;
        }
        setExamQuestions(questions);
        setAnswers(new Array(questions.length).fill(null));
        setTimeLeft(questions.length * 60);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [courseId]);

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/');
      return;
    }

    const loadQuestions = () => {
      setLoadingQuestions(true);
      const questions = getQuestionsForCourse();

      if (questions.length === 0) {
        toast.error('No exam questions available for this course. Please contact admin.', { duration: 5000 });
        setLoadingQuestions(false);
        navigate(`/course/${courseId}`);
        return;
      }

      console.log(`Loaded ${questions.length} questions for Course ${courseId}`);
      setExamQuestions(questions);
      setAnswers(new Array(questions.length).fill(null));
      setTimeLeft(questions.length * 60);
      setLoadingQuestions(false);
    };

    const examResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
    const userResults = examResults.filter(r => r.userId === user.id && r.courseId === parseInt(courseId));
    const hasPassed = userResults.some(r => r.passed === true);

    if (hasPassed) {
      alert('You have already passed this exam. Certificate has been awarded.');
      navigate(`/course/${courseId}`);
      return;
    }

    const failedAttempt = userResults.find(r => !r.passed);
    if (failedAttempt) {
      const confirmRetake = window.confirm('You have previously failed this exam. Do you want to retake it now?');
      if (!confirmRetake) {
        navigate(`/course/${courseId}`);
        return;
      }
    }

    loadQuestions();
  }, [user, courseId, navigate]);

  useEffect(() => {
    return () => {
      if (timerInterval.current) clearInterval(timerInterval.current);
      if (voiceDetectionInterval.current) clearInterval(voiceDetectionInterval.current);
      if (faceDetectionInterval.current) clearInterval(faceDetectionInterval.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const requestCameraAndMicrophone = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        }, 
        audio: true 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
        
        videoRef.current.onloadedmetadata = () => {
          console.log('Video ready, starting real-time face detection...');
          startFaceDetection(); // Start real-time face detection
          startVoiceDetection();
          startExam();
        };
      }
    } catch (err) {
      console.error('Camera/microphone error:', err);
      alert('Camera and Microphone access is required for the exam.');
    }
  };

  const startExam = () => {
    const preventActions = (e) => {
      e.preventDefault();
      setWarnings(prev => {
        const newWarnings = prev + 1;
        toast.error(`⚠️ ${e.type} attempted! Warning ${newWarnings}/5`, { duration: 3000 });
        if (newWarnings >= 5) disqualifyExam();
        return newWarnings;
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        tabSwitchCountRef.current++;
        setWarnings(prev => {
          const newWarnings = prev + 1;
          toast.error(`⚠️ Tab switch detected (${tabSwitchCountRef.current})! Warning ${newWarnings}/5`, { duration: 3000 });
          if (newWarnings >= 5) disqualifyExam();
          return newWarnings;
        });
      }
    };

    document.addEventListener('copy', preventActions);
    document.addEventListener('cut', preventActions);
    document.addEventListener('paste', preventActions);
    document.addEventListener('contextmenu', preventActions);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    try {
      document.documentElement.requestFullscreen();
    } catch (err) {}
    
    setStep('exam');
    
    // Start exam timer
    timerInterval.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerInterval.current);
          submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const disqualifyExam = () => {
    clearInterval(timerInterval.current);
    clearInterval(voiceDetectionInterval.current);
    clearInterval(faceDetectionInterval.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    setExamDisqualified(true);
    alert('Exam disqualified due to multiple violations!');
    navigate(`/course/${courseId}`);
  };

  const submitExam = () => {
    clearInterval(timerInterval.current);
    clearInterval(voiceDetectionInterval.current);
    clearInterval(faceDetectionInterval.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    
    let score = 0;
    answers.forEach((answer, idx) => {
      if (answer === examQuestions[idx]?.correct) score++;
    });

    const percentage = (score / examQuestions.length) * 100;
    const passed = percentage >= 60;
    
    const result = {
      courseId: parseInt(courseId),
      userId: user.id,
      userName: user.name,
      score: score,
      total: examQuestions.length,
      percentage: percentage,
      passed: passed,
      warnings: warnings,
      tabSwitches: tabSwitchCountRef.current,
      faceLostEvents: consecutiveNoFaceRef.current,
      timestamp: Date.now()
    };
    
    const existingResults = JSON.parse(localStorage.getItem('exam_results') || '[]');
    const filteredResults = existingResults.filter(r => !(r.userId === user.id && r.courseId === parseInt(courseId)));
    filteredResults.push(result);
    localStorage.setItem('exam_results', JSON.stringify(filteredResults));
    
    const certificates = JSON.parse(localStorage.getItem(`certificates_${user.id}`) || '[]');
    const course = getCourseData();
    const certData = {
      studentName: user.name,
      courseId: parseInt(courseId),
      courseTitle: course?.title || `Course ${courseId}`,
      score: score,
      total: examQuestions.length,
      percentage: percentage,
      date: new Date().toLocaleDateString(),
      timestamp: Date.now(),
      certificateId: 'NEXUS-' + Date.now().toString(36).toUpperCase()
    };
    
    const existingCertIndex = certificates.findIndex(c => c.courseId === parseInt(courseId));
    if (existingCertIndex !== -1) {
      certificates[existingCertIndex] = certData;
    } else {
      certificates.push(certData);
    }
    localStorage.setItem(`certificates_${user.id}`, JSON.stringify(certificates));
    
    window.dispatchEvent(new Event('storage'));
    navigate('/exam-result', { state: { result, passed } });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loadingQuestions) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div style={{ color: 'var(--text-primary)' }}>Preparing your exam questions...</div>
      </div>
    );
  }

  if (step === 'rules') {
    return (
      <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
        <nav className="sticky top-0 z-50" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <i className="fas fa-brain text-white text-xl"></i>
              </div>
              <span className="text-xl font-bold gradient-text">Nexus Exam</span>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={toggleTheme} className="relative w-10 h-10 rounded-full overflow-hidden transition-all duration-300 hover:scale-110" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? 'rotate-0' : 'rotate-180'}`}>
                  {isDark ? <i className="fas fa-moon text-yellow-400 text-lg"></i> : <i className="fas fa-sun text-orange-500 text-lg"></i>}
                </div>
                <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? '-rotate-180' : 'rotate-0'}`}>
                  {isDark ? <i className="fas fa-sun text-orange-500 text-lg"></i> : <i className="fas fa-moon text-yellow-400 text-lg"></i>}
                </div>
              </button>
            </div>
          </div>
        </nav>

        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <div className="rounded-2xl p-8" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <h1 className="text-3xl font-bold mb-6 text-center" style={{ color: 'var(--text-primary)' }}>📋 Exam Rules & Guidelines</h1>
            
            <div className="space-y-3 mb-8">
              <div className="flex items-center p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <i className="fas fa-exclamation-triangle text-red-500 mr-3 w-6 text-xl"></i>
                <span style={{ color: 'var(--text-secondary)' }}><span className="text-red-500 font-bold">⚠️ REAL-TIME FACE MONITORING ACTIVE ⚠️</span></span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-video text-purple-500 mr-3 w-6 text-xl"></i>
                <span style={{ color: 'var(--text-secondary)' }}>Camera and microphone access is <span className="text-red-500 font-bold">MANDATORY</span></span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-eye text-purple-500 mr-3 w-6"></i>
                <span style={{ color: 'var(--text-secondary)' }}><span className="font-bold">Real-time face detection</span> - Your face is being monitored EVERY SECOND</span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-user-friends text-purple-500 mr-3 w-6"></i>
                <span style={{ color: 'var(--text-secondary)' }}>Multiple faces will trigger immediate warnings</span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-microphone text-purple-500 mr-3 w-6"></i>
                <span style={{ color: 'var(--text-secondary)' }}>Speaking/talking during exam is prohibited</span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-copy text-purple-500 mr-3 w-6"></i>
                <span style={{ color: 'var(--text-secondary)' }}>Copy/Paste is strictly prohibited</span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-window-restore text-purple-500 mr-3 w-6"></i>
                <span style={{ color: 'var(--text-secondary)' }}>Tab switching is not allowed</span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-expand text-purple-500 mr-3 w-6"></i>
                <span style={{ color: 'var(--text-secondary)' }}>Fullscreen mode is required</span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-exclamation-triangle text-yellow-500 mr-3 w-6"></i>
                <span style={{ color: 'var(--text-secondary)' }}>5 warnings = Exam disqualification</span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-clock text-purple-500 mr-3 w-6"></i>
                <span style={{ color: 'var(--text-secondary)' }}>Exam duration: {examQuestions.length} minutes ({examQuestions.length} questions)</span>
              </div>
              <div className="flex items-center p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <i className="fas fa-graduation-cap text-purple-500 mr-3 w-6"></i>
                <span style={{ color: 'var(--text-secondary)' }}>Passing score: 60% ({Math.ceil(examQuestions.length * 0.6)}/{examQuestions.length} correct)</span>
              </div>
            </div>
            
            <div className="mb-4">
              <video ref={videoRef} autoPlay muted playsInline className="w-full rounded-lg bg-black" style={{ maxHeight: '200px', objectFit: 'cover' }} />
              <p className="text-xs text-purple-400 text-center mt-1">
                📹 Real-time face monitoring active - Your face is being checked every second
              </p>
            </div>
            
            <button onClick={requestCameraAndMicrophone} className="w-full py-4 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl text-white font-bold text-lg hover:shadow-lg transition transform hover:scale-105">
              <i className="fas fa-check-circle mr-2"></i>I Agree & Start Exam
            </button>
            
            <p className="text-center text-tertiary text-xs mt-4">
              Questions are generated from this course's modules and definitions
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'exam' && !examDisqualified && examQuestions.length > 0) {
    const currentQ = examQuestions[currentQuestion];
    const progress = ((currentQuestion + 1) / examQuestions.length) * 100;
    
    return (
      <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
        <nav className="sticky top-0 z-50" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
          <div className="container mx-auto px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <i className="fas fa-brain text-white text-xl"></i>
              </div>
              <span className="text-xl font-bold gradient-text">Nexus Exam</span>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={toggleTheme} className="relative w-10 h-10 rounded-full overflow-hidden transition-all duration-300 hover:scale-110" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? 'rotate-0' : 'rotate-180'}`}>
                  {isDark ? <i className="fas fa-moon text-yellow-400 text-lg"></i> : <i className="fas fa-sun text-orange-500 text-lg"></i>}
                </div>
                <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${isDark ? '-rotate-180' : 'rotate-0'}`}>
                  {isDark ? <i className="fas fa-sun text-orange-500 text-lg"></i> : <i className="fas fa-moon text-yellow-400 text-lg"></i>}
                </div>
              </button>
            </div>
          </div>
        </nav>

        <div className="container mx-auto px-4 py-4">
          <div className="sticky top-16 z-40 mb-6 p-4 rounded-2xl" style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
            <div className="flex justify-between items-center flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>🔒 Proctoring Active</span>
                <span className="text-sm text-yellow-500">⚠️ Warnings: {warnings}/5</span>
                <span className={`text-xs px-2 py-1 rounded-full ${faceDetected ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {faceDetected ? `👤 Face Detected (${faceCount})` : '👤 No Face'}
                </span>
                {voiceActive && <span className="text-xs text-blue-500">🎤 Voice Monitor</span>}
                {currentQ?.fromTopic && (
                  <span className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-400">
                    <i className="fas fa-book mr-1"></i>{currentQ.fromTopic}
                  </span>
                )}
              </div>
              <div className="text-4xl font-mono font-bold text-yellow-500">{formatTime(timeLeft)}</div>
              <button onClick={submitExam} className="px-5 py-2 bg-red-500 hover:bg-red-600 rounded-xl text-white font-semibold transition">Submit Exam</button>
            </div>
            <div className="mt-3">
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
              </div>
              <p className="text-tertiary text-xs mt-1">Question {currentQuestion + 1} of {examQuestions.length}</p>
            </div>
          </div>
          
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <div className="rounded-2xl p-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <video ref={videoRef} autoPlay muted playsInline className="w-full rounded-xl bg-black" style={{ transform: 'scaleX(-1)' }} />
                <div className="flex items-center justify-center gap-2 mt-2">
                  <div className={`w-2 h-2 ${faceDetected ? 'bg-green-500' : 'bg-red-500'} rounded-full animate-pulse`}></div>
                  <p className={`text-xs ${faceDetected ? 'text-green-500' : 'text-red-500'}`}>
                    {faceDetected ? `Face Detected (${faceCount} face${faceCount !== 1 ? 's' : ''})` : 'No Face Detected'}
                  </p>
                </div>
                <div className="text-center text-xs text-purple-400 mt-1">
                  <i className="fas fa-shield-alt mr-1"></i> Real-time Monitoring
                </div>
                <div className="text-center text-xs text-gray-500 mt-1">
                  Face check every second
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-2">
              <div className="rounded-2xl p-6" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Question {currentQuestion + 1}</h3>
                <p className="text-lg mb-6" style={{ color: 'var(--text-secondary)' }}>{currentQ.text}</p>
                
                <div className="space-y-3">
                  {currentQ.options.map((opt, idx) => (
                    <div 
                      key={idx} 
                      onClick={() => { 
                        const newAnswers = [...answers]; 
                        newAnswers[currentQuestion] = idx; 
                        setAnswers(newAnswers); 
                      }} 
                      className={`p-4 rounded-xl cursor-pointer transition-all ${answers[currentQuestion] === idx ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' : 'hover:bg-surface-hover'}`} 
                      style={answers[currentQuestion] === idx ? {} : { background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${answers[currentQuestion] === idx ? 'border-white' : 'border-secondary'}`}>
                          {answers[currentQuestion] === idx && <div className="w-3 h-3 bg-white rounded-full"></div>}
                        </div>
                        <span>{String.fromCharCode(65+idx)}. {opt}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-between mt-8">
                  <button 
                    onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))} 
                    className="px-6 py-2 rounded-xl font-semibold transition disabled:opacity-50" 
                    style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }} 
                    disabled={currentQuestion === 0}
                  >
                    Previous
                  </button>
                  {currentQuestion < examQuestions.length - 1 ? (
                    <button 
                      onClick={() => setCurrentQuestion(prev => prev + 1)} 
                      className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white font-semibold hover:shadow-lg transition"
                    >
                      Next
                    </button>
                  ) : (
                    <button 
                      onClick={submitExam} 
                      className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl text-white font-semibold hover:shadow-lg transition"
                    >
                      Finish Exam
                    </button>
                  )}
                </div>
              </div>
              
              <div className="mt-4 rounded-xl p-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <div className="flex flex-wrap gap-2 justify-center">
                  {examQuestions.map((_, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => setCurrentQuestion(idx)} 
                      className={`w-8 h-8 rounded-lg text-sm font-semibold transition ${answers[idx] !== undefined ? 'bg-green-500 text-white' : idx === currentQuestion ? 'bg-purple-500 text-white' : 'bg-tertiary text-secondary'}`} 
                      style={answers[idx] !== undefined ? {} : idx === currentQuestion ? {} : { background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' }}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
      <div style={{ color: 'var(--text-primary)' }}>Loading exam...</div>
    </div>
  );
};

export default FinalExam;