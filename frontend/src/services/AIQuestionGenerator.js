// services/AIQuestionGenerator.js

import courseContentData from '../data/courseContentData';

// Generate AI questions from course content data
export const generateAIQuestions = (courseId, topic, difficulty = 'medium') => {
  // Get course data
  const course = courseContentData[courseId];
  
  if (!course) {
    return generateFallbackQuestions(courseId);
  }
  
  // Generate questions from course modules and topics
  let questions = generateQuestionsFromCourseContent(courseId, course);
  
  // Filter by topic if specified
  if (topic && topic !== 'all') {
    questions = questions.filter(q => 
      q.text.toLowerCase().includes(topic.toLowerCase()) ||
      (q.topic && q.topic.toLowerCase().includes(topic.toLowerCase()))
    );
  }
  
  // Filter by difficulty if not 'mixed'
  if (difficulty !== 'mixed') {
    questions = questions.filter(q => q.difficulty === difficulty);
  }
  
  // Shuffle questions for randomness
  const shuffled = shuffleArray([...questions]);
  
  // Select 30 questions (or all if less than 30)
  let selected = shuffled.slice(0, 30);
  
  // If not enough questions, generate AI-simulated ones based on course content
  if (selected.length < 30) {
    const additionalNeeded = 30 - selected.length;
    const aiGenerated = generateAISimulatedQuestionsFromCourse(course, additionalNeeded, difficulty);
    selected.push(...aiGenerated);
  }
  
  // Mark questions with metadata
  return selected.map((q, idx) => ({
    ...q,
    id: `q_${Date.now()}_${idx}`,
    isAIGenerated: q.isAIGenerated || false,
    difficulty: q.difficulty || difficulty,
    courseId: courseId
  }));
};

// Generate questions directly from course content data
const generateQuestionsFromCourseContent = (courseId, course) => {
  const questions = [];
  
  if (!course || !course.modules) {
    return [];
  }
  
  // Process each module
  course.modules.forEach((module, moduleIdx) => {
    // Process each topic in the module
    module.topics.forEach((topic, topicIdx) => {
      // Generate 1-2 questions per topic based on definition and example
      
      // Question 1: Definition-based question
      if (topic.definition) {
        questions.push({
          text: generateDefinitionQuestion(topic.name, topic.definition),
          options: generateOptionsForDefinition(topic.name, topic.definition, course.title),
          correct: 0,
          topic: topic.name,
          module: module.title,
          difficulty: determineDifficulty(moduleIdx, topicIdx, 'definition'),
          isAIGenerated: false
        });
      }
      
      // Question 2: Example-based question (if example exists)
      if (topic.example) {
        questions.push({
          text: generateExampleQuestion(topic.name, topic.example),
          options: generateOptionsForExample(topic.name, topic.example),
          correct: 0,
          topic: topic.name,
          module: module.title,
          difficulty: determineDifficulty(moduleIdx, topicIdx, 'example'),
          isAIGenerated: false
        });
      }
      
      // Question 3: Application-based question
      questions.push({
        text: generateApplicationQuestion(topic.name, course.title, module.title),
        options: generateOptionsForApplication(topic.name),
        correct: 3, // "All of the above" is usually correct for application questions
        topic: topic.name,
        module: module.title,
        difficulty: determineDifficulty(moduleIdx, topicIdx, 'application'),
        isAIGenerated: false
      });
    });
  });
  
  return questions;
};

// Generate definition-based question
const generateDefinitionQuestion = (topicName, definition) => {
  // Extract key concept from definition (first sentence or key phrase)
  const keyConcept = definition.split('.')[0].substring(0, 100);
  return `Based on the course material, what is the best definition of "${topicName}"?`;
};

// Generate options for definition question
const generateOptionsForDefinition = (topicName, definition, courseTitle) => {
  // Extract key phrases from definition
  const sentences = definition.split('.');
  const correctPhrase = sentences[0].substring(0, 120);
  
  // Generate plausible but incorrect options
  const incorrectOptions = [
    `A completely different concept unrelated to ${topicName}`,
    `A programming technique used in ${courseTitle} for optimization`,
    `A deprecated feature that is no longer recommended`,
    `A third-party library function for data processing`
  ];
  
  return [correctPhrase, ...incorrectOptions.slice(0, 3)];
};

// Generate example-based question
const generateExampleQuestion = (topicName, example) => {
  return `Looking at the provided example for "${topicName}", which of the following correctly demonstrates its usage?`;
};

// Generate options for example question
const generateOptionsForExample = (topicName, example) => {
  // Extract key parts from example
  const exampleLines = example.split('\n').filter(line => line.trim().length > 0);
  const firstExampleLine = exampleLines[0] || `// Example code for ${topicName}`;
  
  return [
    `The example shows: ${firstExampleLine.substring(0, 80)}...`,
    `A completely different implementation of ${topicName}`,
    `An unrelated code snippet that doesn't demonstrate ${topicName}`,
    `A syntax error version of the same concept`
  ];
};

// Generate application-based question
const generateApplicationQuestion = (topicName, courseTitle, moduleTitle) => {
  const scenarios = [
    `In a real-world ${courseTitle} project`,
    `When building a web application`,
    `During the development phase`,
    `For optimizing performance`
  ];
  const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)];
  
  return `${randomScenario}, how would you apply the concept of "${topicName}" from "${moduleTitle}"?`;
};

// Generate options for application question
const generateOptionsForApplication = (topicName) => {
  return [
    `Following the theoretical approach without practical implementation`,
    `Using only the basic syntax ignoring best practices`,
    `Implementing with proper error handling and edge cases`,
    `All of the above approaches depending on the context`
  ];
};

// Determine difficulty based on module and topic position
const determineDifficulty = (moduleIdx, topicIdx, questionType) => {
  // Early modules are easier, later modules are harder
  if (moduleIdx < 3) return 'easy';
  if (moduleIdx < 6) return 'medium';
  
  // For later modules, base on topic position and question type
  if (topicIdx === 0 && questionType === 'definition') return 'easy';
  if (questionType === 'example') return 'medium';
  return 'hard';
};

// Generate AI-simulated questions based on course content when not enough exist
const generateAISimulatedQuestionsFromCourse = (course, count, difficulty) => {
  const aiQuestions = [];
  const modules = course?.modules || [];
  
  for (let i = 0; i < count; i++) {
    const moduleIndex = i % modules.length;
    const module = modules[moduleIndex];
    const topicIndex = Math.floor(i / modules.length) % (module?.topics?.length || 1);
    const topic = module?.topics?.[topicIndex];
    
    if (topic) {
      aiQuestions.push({
        text: `[AI Generated] Based on the "${topic.name}" topic from "${module?.title}", what is a key takeaway?`,
        options: [
          `Understanding the fundamental principles of ${topic.name}`,
          `Applying ${topic.name} in real-world scenarios`,
          `Identifying common pitfalls and best practices for ${topic.name}`,
          `All of the above are important takeaways`
        ],
        correct: 3,
        topic: topic.name,
        module: module?.title,
        difficulty: difficulty,
        isAIGenerated: true
      });
    } else {
      aiQuestions.push({
        text: `[AI Generated] What is an important concept from ${course?.title || 'this course'}?`,
        options: [
          'Theoretical foundations',
          'Practical implementation',
          'Problem-solving strategies',
          'All of the above'
        ],
        correct: 3,
        topic: 'General',
        difficulty: difficulty,
        isAIGenerated: true
      });
    }
  }
  
  return aiQuestions;
};

// Fallback questions if course data is not available
const generateFallbackQuestions = (courseId) => {
  const questions = [];
  for (let i = 0; i < 30; i++) {
    questions.push({
      text: `Question ${i + 1} for Course ${courseId}`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correct: 0,
      topic: 'General',
      difficulty: 'medium',
      isAIGenerated: true
    });
  }
  return questions;
};

// Shuffle array function
const shuffleArray = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

// Get question statistics for analytics
export const getQuestionStatistics = (questions, answers) => {
  const stats = {
    total: questions.length,
    attempted: answers.filter(a => a !== undefined && a !== null).length,
    correct: 0,
    incorrect: 0,
    unattempted: 0,
    byDifficulty: { easy: { total: 0, correct: 0 }, medium: { total: 0, correct: 0 }, hard: { total: 0, correct: 0 } },
    byTopic: {},
    byModule: {}
  };
  
  questions.forEach((q, idx) => {
    const answer = answers[idx];
    const isAnswered = answer !== undefined && answer !== null;
    const isCorrect = isAnswered && answer === q.correct;
    
    if (isAnswered && isCorrect) stats.correct++;
    else if (isAnswered && !isCorrect) stats.incorrect++;
    else stats.unattempted++;
    
    // Difficulty breakdown
    const diff = q.difficulty || 'medium';
    if (stats.byDifficulty[diff]) {
      stats.byDifficulty[diff].total++;
      if (isCorrect) stats.byDifficulty[diff].correct++;
    }
    
    // Topic breakdown
    const topic = q.topic || 'General';
    if (!stats.byTopic[topic]) {
      stats.byTopic[topic] = { total: 0, correct: 0 };
    }
    stats.byTopic[topic].total++;
    if (isCorrect) stats.byTopic[topic].correct++;
    
    // Module breakdown
    const module = q.module || 'General';
    if (!stats.byModule[module]) {
      stats.byModule[module] = { total: 0, correct: 0 };
    }
    stats.byModule[module].total++;
    if (isCorrect) stats.byModule[module].correct++;
  });
  
  return stats;
};

// Get course summary for analytics display
export const getCourseSummary = (courseId) => {
  const course = courseContentData[courseId];
  if (!course) return null;
  
  return {
    title: course.title,
    icon: course.icon,
    color: course.color,
    totalModules: course.modules.length,
    totalTopics: course.modules.reduce((acc, m) => acc + m.topics.length, 0),
    modules: course.modules.map(m => ({
      title: m.title,
      topics: m.topics.map(t => t.name)
    }))
  };
};