// src/utils/courseDataHelper.js

import courseContentData from '../data/courseContentData';

// Get course data from admin updates or fallback to default
export const getCourseData = () => {
  // First check if admin has updated courses
  const adminCoursesData = localStorage.getItem('admin_courses_data');
  if (adminCoursesData) {
    try {
      const parsed = JSON.parse(adminCoursesData);
      if (Object.keys(parsed).length > 0) {
        console.log('Using admin-updated course data');
        return parsed;
      }
    } catch (e) {
      console.error('Error parsing admin courses data:', e);
    }
  }
  
  // Fallback to imported courseContentData
  console.log('Using default course data');
  return convertToObjectFormat(courseContentData);
};

// Convert array format to object format if needed
const convertToObjectFormat = (data) => {
  if (Array.isArray(data)) {
    const obj = {};
    data.forEach(course => {
      obj[course.id] = course;
    });
    return obj;
  }
  return data;
};

// Get single course by ID
export const getCourseById = (courseId) => {
  const courses = getCourseData();
  return courses[courseId] || null;
};

// Get all courses as array
export const getAllCourses = () => {
  const coursesObj = getCourseData();
  return Object.values(coursesObj);
};

// Get modules for a course
export const getCourseModules = (courseId) => {
  const course = getCourseById(courseId);
  return course?.modules || [];
};

// Get topics for a specific module
export const getModuleTopics = (courseId, moduleId) => {
  const modules = getCourseModules(courseId);
  const module = modules.find(m => m.id === moduleId);
  return module?.topics || [];
};

// Get topic by name
export const getTopicByName = (courseId, moduleId, topicName) => {
  const modules = getCourseModules(courseId);
  const module = modules[moduleId];
  return module?.topics?.find(t => t.name === topicName) || null;
};

// Listen for course data updates (for real-time updates)
export const subscribeToCourseUpdates = (callback) => {
  const handleStorageChange = (e) => {
    if (e.key === 'admin_courses_data') {
      console.log('Course data updated by admin, refreshing...');
      callback();
    }
  };
  window.addEventListener('storage', handleStorageChange);
  return () => window.removeEventListener('storage', handleStorageChange);
};

// Check if course data is from admin
export const isUsingAdminData = () => {
  return !!localStorage.getItem('admin_courses_data');
};

// Get last updated timestamp
export const getLastUpdated = () => {
  return localStorage.getItem('courses_last_updated') || null;
};