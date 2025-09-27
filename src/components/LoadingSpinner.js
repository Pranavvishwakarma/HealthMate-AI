import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Heart, Stethoscope } from 'lucide-react';

const LoadingSpinner = ({ darkMode, message = "Analyzing your symptoms..." }) => {
  const iconVariants = {
    animate: {
      rotate: 360,
      transition: {
        duration: 2,
        repeat: Infinity,
        ease: "linear"
      }
    }
  };

  const pulseVariants = {
    animate: {
      scale: [1, 1.2, 1],
      opacity: [0.7, 1, 0.7],
      transition: {
        duration: 1.5,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative mb-6">
        {/* Outer rotating ring */}
        <motion.div
          variants={iconVariants}
          animate="animate"
          className={`w-20 h-20 rounded-full border-4 border-transparent ${
            darkMode 
              ? 'border-t-blue-400 border-r-indigo-400' 
              : 'border-t-blue-500 border-r-indigo-500'
          }`}
        />
        
        {/* Inner pulsing icon */}
        <motion.div
          variants={pulseVariants}
          animate="animate"
          className="absolute inset-0 flex items-center justify-center"
        >
          <Stethoscope className={`w-8 h-8 ${darkMode ? 'text-navy-400' : 'text-navy-600'}`} />
        </motion.div>
        
        {/* Floating icons */}
        <motion.div
          animate={{
            y: [-10, 10, -10],
            x: [-5, 5, -5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-2 -right-2"
        >
          <Heart className={`w-4 h-4 ${darkMode ? 'text-red-400' : 'text-red-500'}`} />
        </motion.div>
        
        <motion.div
          animate={{
            y: [10, -10, 10],
            x: [5, -5, 5],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
          className="absolute -bottom-2 -left-2"
        >
          <Activity className={`w-4 h-4 ${darkMode ? 'text-green-400' : 'text-green-500'}`} />
        </motion.div>
      </div>
      
      {/* Loading text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center"
      >
        <h3 className={`text-lg font-semibold mb-2 ${
          darkMode ? 'text-white' : 'text-slate-800'
        }`}>
          {message}
        </h3>
        <div className="flex items-center justify-center space-x-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2,
              }}
              className={`w-2 h-2 rounded-full ${
                darkMode ? 'bg-blue-400' : 'bg-blue-500'
              }`}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default LoadingSpinner;