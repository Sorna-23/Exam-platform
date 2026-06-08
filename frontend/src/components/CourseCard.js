import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const CourseCard = ({ course, user }) => {
  const navigate = useNavigate();
  
  const progress = JSON.parse(localStorage.getItem(`course_${course.id}_progress_${user?.id}`) || '0');
  const isCompleted = progress >= 4;
  
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-white/10 backdrop-blur-lg rounded-2xl overflow-hidden cursor-pointer border border-white/20 hover:border-purple-400 transition"
      onClick={() => navigate(`/course/${course.id}`)}
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
            <i className={`fas ${course.icon} text-white text-xl`}></i>
          </div>
          {isCompleted ? (
            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs">Completed</span>
          ) : progress > 0 ? (
            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs">In Progress</span>
          ) : (
            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs">New</span>
          )}
        </div>
        
        <h3 className="text-white font-bold text-lg mb-2">{course.title}</h3>
        <p className="text-white/60 text-sm mb-3">{course.category} • {course.level}</p>
        
        <div className="flex items-center justify-between text-white/50 text-sm mb-3">
          <span><i className="fas fa-clock mr-1"></i>{course.duration}</span>
          <span><i className="fas fa-users mr-1"></i>{course.students} students</span>
        </div>
        
        {progress > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-white/70 text-xs mb-1">
              <span>Progress</span>
              <span>{Math.round((progress / 4) * 100)}%</span>
            </div>
            <div className="h-1 bg-white/20 rounded-full">
              <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full" style={{ width: `${(progress / 4) * 100}%` }}></div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CourseCard;