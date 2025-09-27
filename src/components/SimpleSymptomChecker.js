'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, X, AlertTriangle, Heart, Clock, MapPin, Download, Thermometer, Activity, Shield, Zap, Star, Stethoscope, Moon, Sun, Users, Award, BookOpen, MessageSquare, Settings, BarChart3, TrendingUp, Send, User, LogOut } from 'lucide-react';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import ParticleBackground from './ParticleBackground';
import LoadingSpinner from './LoadingSpinner';
import AuthModal from './AuthModal';
import { useAuth } from '../contexts/AuthContext';

const SYMPTOMS = [
  'Headache', 'Fever', 'Cough', 'Sore Throat', 'Fatigue', 'Nausea', 'Dizziness',
  'Chest Pain', 'Shortness of Breath', 'Abdominal Pain', 'Back Pain', 'Joint Pain',
  'Muscle Aches', 'Runny Nose', 'Congestion', 'Vomiting', 'Diarrhea', 'Rash',
  'Swelling', 'Difficulty Sleeping', 'Loss of Appetite', 'Weight Loss', 'Chills',
  'Anxiety', 'Depression', 'Memory Issues', 'Confusion', 'Blurred Vision', 'Hearing Loss'
];

const URGENCY_LEVELS = {
  LOW: { 
    color: 'bg-gradient-to-r from-slate-600 to-slate-700', 
    darkColor: 'bg-gradient-to-r from-slate-700 to-slate-800',
    text: 'Low Priority - Monitor Symptoms', 
    emoji: '✓', 
    icon: Shield,
    description: 'Continue monitoring and maintain healthy habits'
  },
  MEDIUM: { 
    color: 'bg-gradient-to-r from-navy-600 to-navy-700', 
    darkColor: 'bg-gradient-to-r from-navy-700 to-navy-800',
    text: 'Medium Priority - Consider Medical Consultation', 
    emoji: '!', 
    icon: AlertTriangle,
    description: 'Schedule a consultation if symptoms persist or worsen'
  },
  HIGH: { 
    color: 'bg-gradient-to-r from-navy-700 to-indigo-800', 
    darkColor: 'bg-gradient-to-r from-navy-800 to-indigo-900',
    text: 'High Priority - Seek Medical Attention', 
    emoji: '!!', 
    icon: Zap,
    description: 'Contact your healthcare provider within 24 hours'
  },
  CRITICAL: { 
    color: 'bg-gradient-to-r from-red-600 to-red-700', 
    darkColor: 'bg-gradient-to-r from-red-700 to-red-800',
    text: 'Critical - Emergency Medical Care Required', 
    emoji: '⚠', 
    icon: AlertTriangle,
    description: 'Seek immediate emergency medical attention - Call 911'
  }
};

const HEALTH_TIPS = [
  "💧 Stay hydrated - drink at least 8 glasses of water daily",
  "🏃‍♂️ Get 30 minutes of exercise daily to boost immunity",
  "😴 Aim for 7-9 hours of quality sleep each night",
  "🥗 Eat a balanced diet rich in fruits and vegetables",
  "🧘‍♀️ Practice stress management through meditation",
  "🚭 Avoid smoking and limit alcohol consumption",
  "🧼 Wash your hands frequently to prevent infections",
  "☀️ Get some sunlight daily for natural vitamin D",
  "🧠 Keep your mind active with reading and puzzles",
  "👥 Maintain social connections for mental health"
];

const AI_INSIGHTS = [
  "Based on symptom patterns, consider tracking your sleep quality",
  "Your symptoms may be related to seasonal changes",
  "Consider discussing stress management with your healthcare provider",
  "Regular exercise might help alleviate some of these symptoms",
  "Hydration levels can significantly impact symptom severity"
];

export default function SimpleSymptomChecker() {
  const { user, isAuthenticated, logout, getAuthHeaders } = useAuth();
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [severity, setSeverity] = useState(5);
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [currentTip, setCurrentTip] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [aiInsight, setAiInsight] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [userMessage, setUserMessage] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(!isAuthenticated);
  const [savedData, setSavedData] = useState([]);
  
  // Debounced search term for better performance
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % HEALTH_TIPS.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Fetch saved data when user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      setShowAuthModal(false);
      fetchSavedData();
    } else {
      setShowAuthModal(true);
    }
  }, [isAuthenticated]);

  const fetchSavedData = async () => {
    try {
      const response = await fetch('/api/symptoms', {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        const mongoData = data.data || [];
        setSavedData(mongoData);
        
        // Convert MongoDB data to history format for display
        const formattedHistory = mongoData.map(item => ({
          id: item._id,
          symptoms: item.symptoms.map(s => s.name),
          severity: item.overallSeverity,
          urgency: item.analysis?.urgency || 'LOW',
          recommendation: item.analysis?.recommendations?.[0] || 'Monitor symptoms',
          reasoning: item.analysis?.possibleConditions?.[0] || 'General health monitoring',
          timestamp: item.createdAt || item.timestamp,
          aiInsight: item.analysis?.aiInsight || '',
          riskFactors: [],
          nearbyOptions: [
            { name: 'City General Hospital', distance: '2.3 miles', type: 'Emergency', rating: 4.8, waitTime: '15-30 min' },
            { name: 'QuickCare Clinic', distance: '0.8 miles', type: 'Urgent Care', rating: 4.6, waitTime: '5-15 min' },
            { name: 'Dr. Smith Family Practice', distance: '1.2 miles', type: 'Primary Care', rating: 4.9, waitTime: 'Same day' },
            { name: 'HealthFirst Telemedicine', distance: 'Online', type: 'Virtual Care', rating: 4.7, waitTime: 'Immediate' }
          ]
        }));
        
        setHistory(formattedHistory);
      }
    } catch (error) {
      console.error('Error fetching saved data:', error);
    }
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const filteredSymptoms = SYMPTOMS.filter(symptom =>
    symptom.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) &&
    !selectedSymptoms.includes(symptom)
  );

  const addSymptom = (symptom) => {
    setSelectedSymptoms([...selectedSymptoms, symptom]);
    setSearchTerm('');
    
    // Generate AI insight based on symptom
    const insight = AI_INSIGHTS[Math.floor(Math.random() * AI_INSIGHTS.length)];
    setAiInsight(insight);
  };

  const removeSymptom = (symptom) => {
    setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
  };

  const sendMessage = async () => {
    if (!userMessage.trim()) return;
    
    const newMessage = {
      id: Date.now(),
      text: userMessage,
      sender: 'user',
      timestamp: new Date()
    };
    
    // Add user message immediately
    setChatMessages(prev => [...prev, newMessage]);
    
    // Add loading message
    const loadingMessage = {
      id: Date.now() + 1,
      text: 'HealthMate AI is analyzing your symptoms...',
      sender: 'ai',
      timestamp: new Date(),
      isLoading: true
    };
    
    setChatMessages(prev => [...prev, loadingMessage]);
    setUserMessage('');
    
    try {
      // Prepare message with symptom context
      let contextualMessage = userMessage;
      if (selectedSymptoms.length > 0) {
        contextualMessage = `I'm experiencing these symptoms: ${selectedSymptoms.join(', ')}. ${userMessage}`;
      }
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: contextualMessage,
          conversationHistory: chatMessages.filter(msg => !msg.isLoading).map(msg => ({
            role: msg.sender === 'user' ? 'user' : 'assistant',
            content: msg.text
          }))
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get AI response');
      }
      
      // Create AI response with recommendations
      const aiResponse = {
        id: Date.now() + 2,
        text: data.response,
        sender: 'ai',
        timestamp: new Date(),
        severity: data.severity,
        recommendations: data.recommendations,
        isHealthRelated: data.isHealthRelated
      };
      
      // Replace loading message with actual response
      setChatMessages(prev => 
        prev.map(msg => 
          msg.isLoading ? aiResponse : msg
        )
      );
      
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Replace loading message with error message
      const errorMessage = {
        id: Date.now() + 2,
        text: 'Sorry, I encountered an error. Please make sure you have set up your OpenAI API key in the .env.local file. For now, here\'s some general advice: If you\'re experiencing symptoms, monitor them closely and consult a healthcare professional if they persist or worsen.',
        sender: 'ai',
        timestamp: new Date(),
        isError: true
      };
      
      setChatMessages(prev => 
        prev.map(msg => 
          msg.isLoading ? errorMessage : msg
        )
      );
    }
  };

  const analyzeSymptoms = async () => {
    if (selectedSymptoms.length === 0) return;

    setIsAnalyzing(true);

    const criticalSymptoms = ['Chest Pain', 'Shortness of Breath', 'Severe Headache'];
    const highSymptoms = ['Fever', 'Vomiting', 'Severe Pain'];
    const mediumSymptoms = ['Cough', 'Fatigue', 'Nausea'];

    let urgency = 'LOW';
    let recommendation = 'Monitor symptoms and rest. Consider home remedies and stay hydrated.';
    let reasoning = 'Based on your symptoms, this appears to be a minor health concern that can be managed at home.';

    // Enhanced AI analysis with more sophisticated logic
    const symptomCount = selectedSymptoms.length;
    const hasMultipleSymptoms = symptomCount >= 3;
    const hasCriticalSymptom = selectedSymptoms.some(s => criticalSymptoms.includes(s));
    const hasHighSymptom = selectedSymptoms.some(s => highSymptoms.includes(s));
    const hasMediumSymptom = selectedSymptoms.some(s => mediumSymptoms.includes(s));

    if (hasCriticalSymptom || severity >= 9 || (hasMultipleSymptoms && severity >= 8)) {
      urgency = 'CRITICAL';
      recommendation = 'Seek immediate emergency medical attention. Call 911 or go to the nearest emergency room now.';
      reasoning = 'Your symptoms indicate a potentially serious condition requiring immediate medical evaluation and treatment. The combination of symptoms and severity level suggests urgent care is needed.';
    } else if (hasHighSymptom || severity >= 7 || (hasMultipleSymptoms && severity >= 6)) {
      urgency = 'HIGH';
      recommendation = 'Schedule an appointment with your doctor within 24 hours for proper evaluation.';
      reasoning = 'Your symptoms suggest you should see a healthcare provider soon for proper diagnosis and treatment. The severity and combination of symptoms warrant professional medical attention.';
    } else if (hasMediumSymptom || severity >= 5 || hasMultipleSymptoms) {
      urgency = 'MEDIUM';
      recommendation = 'Consider seeing a doctor if symptoms persist or worsen. Monitor closely and rest.';
      reasoning = 'Your symptoms are concerning but not immediately dangerous. Keep track of any changes or worsening. If symptoms persist for more than 2-3 days, consider medical consultation.';
    }

    const newAnalysis = {
      id: Date.now(),
      symptoms: selectedSymptoms,
      overallSeverity: severity,
      urgency,
      recommendation,
      reasoning,
      timestamp: new Date().toISOString(),
      aiInsight: AI_INSIGHTS[Math.floor(Math.random() * AI_INSIGHTS.length)],
      riskFactors: analyzeRiskFactors(selectedSymptoms, severity),
      nearbyOptions: [
        { name: 'City General Hospital', distance: '2.3 miles', type: 'Emergency', rating: 4.8, waitTime: '15-30 min' },
        { name: 'QuickCare Clinic', distance: '0.8 miles', type: 'Urgent Care', rating: 4.6, waitTime: '5-15 min' },
        { name: 'Dr. Smith Family Practice', distance: '1.2 miles', type: 'Primary Care', rating: 4.9, waitTime: 'Same day' },
        { name: 'HealthFirst Telemedicine', distance: 'Online', type: 'Virtual Care', rating: 4.7, waitTime: 'Immediate' }
      ]
    };

    setAnalysis(newAnalysis);
    
    // Save to MongoDB if user is authenticated
    if (isAuthenticated) {
      try {
        const response = await fetch('/api/symptoms', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...getAuthHeaders()
          },
          body: JSON.stringify({
            symptoms: selectedSymptoms.map(symptom => ({
              name: symptom,
              severity: severity,
              duration: 'Current'
            })),
            overallSeverity: severity,
            analysis: {
              possibleConditions: [reasoning],
              recommendations: [recommendation],
              urgency: urgency,
              aiInsight: newAnalysis.aiInsight
            },
            status: 'active'
          })
        });

        if (response.ok) {
          const savedData = await response.json();
          console.log('Data saved to MongoDB:', savedData);
          // Refresh the data from MongoDB after saving
          fetchSavedData();
        }
      } catch (error) {
        console.error('Error saving to MongoDB:', error);
      }
    } else {
      // If not authenticated, just add to local history
      const updatedHistory = [newAnalysis, ...history];
      setHistory(updatedHistory);
    }

    setIsAnalyzing(false);
  };

  const analyzeRiskFactors = (symptoms, severityLevel) => {
    const factors = [];
    
    if (symptoms.includes('Fever') && symptoms.includes('Cough')) {
      factors.push('Possible respiratory infection');
    }
    if (symptoms.includes('Chest Pain') && symptoms.includes('Shortness of Breath')) {
      factors.push('Cardiovascular concern - seek immediate care');
    }
    if (symptoms.includes('Headache') && symptoms.includes('Nausea')) {
      factors.push('Possible neurological symptoms');
    }
    if (severityLevel >= 8) {
      factors.push('High severity level indicates significant discomfort');
    }
    if (symptoms.length >= 4) {
      factors.push('Multiple symptoms may indicate systemic condition');
    }
    
    return factors.length > 0 ? factors : ['No specific risk factors identified'];
  };

  const exportToPDF = () => {
    const pdf = new jsPDF();
    pdf.setFontSize(20);
    pdf.text('HealthMate AI - Medical History Report', 20, 30);
    
    let yPosition = 50;
    history.forEach((entry, index) => {
      if (yPosition > 250) {
        pdf.addPage();
        yPosition = 30;
      }
      
      pdf.setFontSize(14);
      pdf.text(`Entry ${index + 1} - ${format(new Date(entry.timestamp), 'PPpp')}`, 20, yPosition);
      yPosition += 10;
      
      pdf.setFontSize(12);
      pdf.text(`Symptoms: ${entry.symptoms.join(', ')}`, 20, yPosition);
      yPosition += 8;
      pdf.text(`Severity: ${entry.severity}/10`, 20, yPosition);
      yPosition += 8;
      pdf.text(`Urgency: ${entry.urgency}`, 20, yPosition);
      yPosition += 8;
      pdf.text(`Recommendation: ${entry.recommendation}`, 20, yPosition, { maxWidth: 170 });
      yPosition += 20;
    });
    
    pdf.save('healthmate-history.pdf');
  };

  return (
    <>
      <style jsx>{`
        .symptom-checker {
          min-height: 100vh;
          transition: all 0.3s ease;
        }
        
        .glass-effect {
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .hover-scale {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        
        .hover-scale:hover {
          transform: scale(1.02);
          box-shadow: 0 10px 25px rgba(59, 130, 246, 0.15);
        }
        
        .pulse {
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        
        .gradient-text {
          background: linear-gradient(135deg, #3b82f6, #1e40af);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .dark .gradient-text {
          background: linear-gradient(135deg, #60a5fa, #3b82f6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .fade-in {
          animation: fadeIn 0.5s ease-in;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .slide-in {
          animation: slideIn 0.3s ease-out;
        }
        
        @keyframes slideIn {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        .bounce-in {
          animation: bounceIn 0.6s ease-out;
        }
        
        @keyframes bounceIn {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.05); }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); opacity: 1; }
        }
        
        .floating {
          animation: floating 3s ease-in-out infinite;
        }
        
        @keyframes floating {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        .glow {
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
          transition: box-shadow 0.3s ease;
        }
        
        .glow:hover {
          box-shadow: 0 0 30px rgba(59, 130, 246, 0.5);
        }
        
        .shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }
        
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
      <ParticleBackground darkMode={darkMode} />
      
      {/* Show authentication modal first if not authenticated */}
      {!isAuthenticated && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <AuthModal 
            isOpen={showAuthModal} 
            onClose={() => {}} // Prevent closing when not authenticated
            darkMode={darkMode}
          />
        </div>
      )}
      
      {/* Main content - only show when authenticated */}
      {isAuthenticated && (
      <div className={`symptom-checker min-h-screen transition-all duration-500 relative z-10 ${
        darkMode 
          ? 'bg-gradient-to-br from-slate-900 via-navy-900 to-blue-900' 
          : 'bg-gradient-to-br from-navy-50 via-blue-50 to-slate-100'
      }`}>
        
        {/* Main Layout with Left Content and Right AI Doctor Chatbot */}
        <div className="flex h-screen">
          
          {/* Left Side - Main Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="container mx-auto px-6 py-8">
              {/* Enhanced Header with Theme Toggle */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center mb-12"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <motion.div 
                      className={`p-4 rounded-2xl shadow-xl ${
                        darkMode 
                          ? 'bg-gradient-to-r from-navy-600 to-blue-700' 
                          : 'bg-gradient-to-r from-navy-500 to-blue-600'
                      }`}
                      whileHover={{ scale: 1.05, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <Stethoscope className="w-10 h-10 text-white" />
                    </motion.div>
                    <div>
                      <h1 className={`text-4xl font-bold gradient-text mb-2`}>
                        HealthMate AI
                      </h1>
                      <p className={`text-lg ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                        Your Intelligent Health Companion
                      </p>
                    </div>
                  </div>
                  
                  {/* Authentication and Theme Controls */}
                  <div className="flex items-center gap-3">
                    {/* User Authentication */}
                    {isAuthenticated ? (
                      <div className="flex items-center gap-3">
                        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                          darkMode ? 'bg-slate-800 text-white' : 'bg-white text-slate-700'
                        } shadow-lg`}>
                          <User className="w-4 h-4" />
                          <span className="text-sm font-medium">{user?.name || user?.email}</span>
                        </div>
                        <motion.button
                          onClick={logout}
                          className={`p-3 rounded-xl shadow-lg transition-all duration-300 ${
                            darkMode 
                              ? 'bg-red-600 text-white hover:bg-red-700' 
                              : 'bg-red-500 text-white hover:bg-red-600'
                          }`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          title="Logout"
                        >
                          <LogOut className="w-5 h-5" />
                        </motion.button>
                      </div>
                    ) : (
                      <motion.button
                        onClick={() => setShowAuthModal(true)}
                        className={`px-6 py-3 rounded-xl shadow-lg transition-all duration-300 font-medium ${
                          darkMode 
                            ? 'bg-blue-600 text-white hover:bg-blue-700' 
                            : 'bg-blue-500 text-white hover:bg-blue-600'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Sign In
                      </motion.button>
                    )}
                    
                    {/* Theme Toggle */}
                    <motion.button
                      onClick={toggleTheme}
                      className={`p-3 rounded-xl shadow-lg transition-all duration-300 ${
                        darkMode 
                          ? 'bg-slate-800 text-yellow-400 hover:bg-slate-700' 
                          : 'bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {isClient && (darkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />)}
                    </motion.button>
                  </div>
                </div>
              </motion.div>

              {/* Health Tip Banner with Enhanced Design */}
              <motion.div
                key={currentTip}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8 mx-auto max-w-4xl"
              >
                <div className={`p-6 rounded-2xl shadow-xl ${
                  darkMode 
                    ? 'bg-gradient-to-r from-navy-600 to-blue-700' 
                    : 'bg-gradient-to-r from-navy-500 to-blue-600'
                } text-white relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                  <div className="relative flex items-center justify-center gap-4">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    >
                      <Shield className="w-6 h-6" />
                    </motion.div>
                    <p className="font-semibold text-center text-lg">{HEALTH_TIPS[currentTip]}</p>
                    <motion.div
                      animate={{ rotate: -360 }}
                      transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                    >
                      <Activity className="w-6 h-6" />
                    </motion.div>
                  </div>
                </div>
              </motion.div>

              {/* AI Insight Banner */}
              <AnimatePresence>
                {aiInsight && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`mb-8 mx-auto max-w-4xl p-4 rounded-xl ${
                      darkMode 
                        ? 'bg-purple-900/50 border border-purple-700 text-purple-200' 
                        : 'bg-purple-50 border border-purple-200 text-purple-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <BarChart3 className="w-5 h-5" />
                      <p className="font-medium">💡 AI Insight: {aiInsight}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Symptom Input Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className={`p-8 rounded-3xl shadow-2xl mb-8 glass-effect ${
                  darkMode 
                    ? 'bg-slate-800/50 border border-slate-700' 
                    : 'bg-white/80 border border-white/20'
                }`}
              >
                <div className="flex items-center gap-3 mb-6">
                  <Search className={`w-6 h-6 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                  <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                    Describe Your Symptoms
                  </h2>
                </div>
                
                <div className="relative mb-6">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search symptoms (e.g., headache, fever, cough)..."
                    className={`w-full px-6 py-4 rounded-2xl border-2 transition-all duration-300 ${
                      darkMode
                        ? 'bg-slate-700 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500'
                        : 'bg-white border-slate-200 text-slate-800 placeholder-slate-500 focus:border-blue-500'
                    } focus:outline-none focus:ring-4 focus:ring-blue-500/20 text-lg`}
                  />
                  <Search className={`absolute right-4 top-1/2 transform -translate-y-1/2 w-6 h-6 ${
                    darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`} />
                </div>

                {/* Symptom Suggestions */}
                {searchTerm && filteredSymptoms.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`mb-6 p-4 rounded-2xl ${
                      darkMode ? 'bg-slate-700' : 'bg-slate-50'
                    }`}
                  >
                    <p className={`text-sm font-medium mb-3 ${
                      darkMode ? 'text-slate-300' : 'text-slate-600'
                    }`}>
                      Suggested symptoms:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {filteredSymptoms.slice(0, 6).map((symptom) => (
                        <motion.button
                          key={symptom}
                          onClick={() => addSymptom(symptom)}
                          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                            darkMode
                              ? 'bg-blue-600 hover:bg-blue-700 text-white'
                              : 'bg-blue-500 hover:bg-blue-600 text-white'
                          } hover:scale-105 shadow-lg`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Plus className="w-4 h-4 inline mr-2" />
                          {symptom}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Selected Symptoms */}
                {selectedSymptoms.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mb-6"
                  >
                    <p className={`text-lg font-semibold mb-4 ${
                      darkMode ? 'text-white' : 'text-slate-800'
                    }`}>
                      Selected Symptoms ({selectedSymptoms.length}):
                    </p>
                    <div className="flex flex-wrap gap-3">
                      {selectedSymptoms.map((symptom) => (
                        <motion.div
                          key={symptom}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          className={`flex items-center gap-2 px-4 py-3 rounded-2xl shadow-lg ${
                            darkMode
                              ? 'bg-gradient-to-r from-navy-600 to-blue-700 text-white'
                              : 'bg-gradient-to-r from-navy-500 to-blue-600 text-white'
                          }`}
                        >
                          <span className="font-medium">{symptom}</span>
                          <motion.button
                            onClick={() => removeSymptom(symptom)}
                            className="p-1 rounded-full hover:bg-white/20 transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <X className="w-4 h-4" />
                          </motion.button>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Severity Slider */}
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <label className={`text-lg font-semibold ${
                      darkMode ? 'text-white' : 'text-slate-800'
                    }`}>
                      Severity Level: {severity}/10
                    </label>
                    <div className="flex items-center gap-2">
                      <Thermometer className={`w-5 h-5 ${
                        severity <= 3 ? 'text-green-500' :
                        severity <= 6 ? 'text-yellow-500' :
                        severity <= 8 ? 'text-orange-500' : 'text-red-500'
                      }`} />
                      <span className={`text-sm font-medium ${
                        severity <= 3 ? 'text-green-500' :
                        severity <= 6 ? 'text-yellow-500' :
                        severity <= 8 ? 'text-orange-500' : 'text-red-500'
                      }`}>
                        {severity <= 3 ? 'Mild' :
                         severity <= 6 ? 'Moderate' :
                         severity <= 8 ? 'Severe' : 'Critical'}
                      </span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={severity}
                    onChange={(e) => setSeverity(parseInt(e.target.value))}
                    className={`w-full h-3 rounded-lg appearance-none cursor-pointer ${
                      darkMode ? 'bg-slate-700' : 'bg-slate-200'
                    }`}
                    style={{
                      background: `linear-gradient(to right, 
                        #10b981 0%, #10b981 ${(severity-1)*10}%, 
                        #f59e0b ${(severity-1)*10}%, #f59e0b ${(severity-1)*15}%,
                        #ef4444 ${(severity-1)*15}%, #ef4444 100%)`
                    }}
                  />
                  <div className="flex justify-between text-xs mt-2">
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Mild</span>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Moderate</span>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Severe</span>
                    <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>Critical</span>
                  </div>
                </div>

                {/* Analyze Button */}
                <motion.button
                  onClick={analyzeSymptoms}
                  disabled={selectedSymptoms.length === 0}
                  className={`w-full py-4 px-8 rounded-2xl font-bold text-lg transition-all duration-300 ${
                    selectedSymptoms.length > 0
                      ? darkMode
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white shadow-xl hover:shadow-2xl'
                        : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-xl hover:shadow-2xl'
                      : darkMode
                      ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  } hover-scale`}
                  whileHover={selectedSymptoms.length > 0 ? { scale: 1.02 } : {}}
                  whileTap={selectedSymptoms.length > 0 ? { scale: 0.98 } : {}}
                >
                  <div className="flex items-center justify-center gap-3">
                    <Activity className="w-6 h-6" />
                    Analyze Symptoms
                  </div>
                </motion.button>
              </motion.div>

              {/* Analysis Results */}
              <AnimatePresence>
                {analysis && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`p-8 rounded-3xl shadow-2xl mb-8 ${
                      darkMode ? 'bg-slate-800/50 border border-slate-700' : 'bg-white/80 border border-white/20'
                    } glass-effect`}
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className={`p-3 rounded-2xl ${
                        darkMode ? URGENCY_LEVELS[analysis.urgency].darkColor : URGENCY_LEVELS[analysis.urgency].color
                      }`}>
{(() => {
  const IconComponent = URGENCY_LEVELS[analysis.urgency].icon;
  return <IconComponent className="w-6 h-6 text-white" />;
})()}
                      </div>
                      <div>
                        <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                          Health Analysis Results
                        </h3>
                        <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                          {format(new Date(analysis.timestamp), 'PPpp')}
                        </p>
                      </div>
                    </div>

                    {/* Urgency Level */}
                    <div className={`p-6 rounded-2xl mb-6 ${
                      darkMode ? URGENCY_LEVELS[analysis.urgency].darkColor : URGENCY_LEVELS[analysis.urgency].color
                    } text-white`}>
                      <div className="flex items-center gap-4 mb-4">
                        <span className="text-3xl">{URGENCY_LEVELS[analysis.urgency].emoji}</span>
                        <div>
                          <h4 className="text-xl font-bold">{URGENCY_LEVELS[analysis.urgency].text}</h4>
                          <p className="opacity-90">{URGENCY_LEVELS[analysis.urgency].description}</p>
                        </div>
                      </div>
                      <div className={`p-4 rounded-xl bg-white/10 backdrop-blur-sm`}>
                        <p className="font-semibold mb-2">Recommendation:</p>
                        <p>{analysis.recommendation}</p>
                      </div>
                    </div>

                    {/* Detailed Analysis */}
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                      <div className={`p-6 rounded-2xl ${
                        darkMode ? 'bg-slate-700/50' : 'bg-slate-50'
                      }`}>
                        <h5 className={`font-bold mb-3 flex items-center gap-2 ${
                          darkMode ? 'text-white' : 'text-slate-800'
                        }`}>
                          <Heart className="w-5 h-5 text-red-500" />
                          Symptoms Analyzed
                        </h5>
                        <div className="flex flex-wrap gap-2">
                          {analysis.symptoms.map((symptom) => (
                            <span
                              key={symptom}
                              className={`px-3 py-1 rounded-lg text-sm ${
                                darkMode ? 'bg-slate-600 text-slate-200' : 'bg-white text-slate-700'
                              }`}
                            >
                              {symptom}
                            </span>
                          ))}
                        </div>
                        <div className="mt-4">
                          <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                            Severity Level: <span className="font-semibold">{analysis.severity}/10</span>
                          </p>
                        </div>
                      </div>

                      <div className={`p-6 rounded-2xl ${
                        darkMode ? 'bg-slate-700/50' : 'bg-slate-50'
                      }`}>
                        <h5 className={`font-bold mb-3 flex items-center gap-2 ${
                          darkMode ? 'text-white' : 'text-slate-800'
                        }`}>
                          <AlertTriangle className="w-5 h-5 text-yellow-500" />
                          Risk Factors
                        </h5>
                        <ul className="space-y-2">
                          {analysis.riskFactors.map((factor, index) => (
                            <li
                              key={index}
                              className={`text-sm flex items-start gap-2 ${
                                darkMode ? 'text-slate-300' : 'text-slate-600'
                              }`}
                            >
                              <span className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></span>
                              {factor}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Reasoning */}
                    <div className={`p-6 rounded-2xl mb-6 ${
                      darkMode ? 'bg-blue-900/30 border border-blue-700' : 'bg-blue-50 border border-blue-200'
                    }`}>
                      <h5 className={`font-bold mb-3 flex items-center gap-2 ${
                        darkMode ? 'text-blue-300' : 'text-blue-800'
                      }`}>
                        <BarChart3 className="w-5 h-5" />
                        AI Analysis Reasoning
                      </h5>
                      <p className={`${darkMode ? 'text-blue-200' : 'text-blue-700'}`}>
                        {analysis.reasoning}
                      </p>
                    </div>

                    {/* Nearby Healthcare Options */}
                    <div className={`p-6 rounded-2xl ${
                      darkMode ? 'bg-slate-700/50' : 'bg-slate-50'
                    }`}>
                      <h5 className={`font-bold mb-4 flex items-center gap-2 ${
                        darkMode ? 'text-white' : 'text-slate-800'
                      }`}>
                        <MapPin className="w-5 h-5 text-green-500" />
                        Nearby Healthcare Options
                      </h5>
                      <div className="grid gap-4">
                        {analysis.nearbyOptions.map((option, index) => (
                          <div
                            key={index}
                            className={`p-4 rounded-xl border transition-all duration-200 hover:shadow-lg ${
                              darkMode 
                                ? 'bg-slate-600/50 border-slate-600 hover:border-slate-500' 
                                : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <h6 className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                                  {option.name}
                                </h6>
                                <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                                  {option.type} • {option.distance}
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-1 mb-1">
                                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                                  <span className={`text-sm font-medium ${
                                    darkMode ? 'text-slate-300' : 'text-slate-600'
                                  }`}>
                                    {option.rating}
                                  </span>
                                </div>
                                <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                                  Wait: {option.waitTime}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* History Section */}
              {history.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`p-8 rounded-3xl shadow-2xl mb-8 ${
                    darkMode ? 'bg-slate-800/50 border border-slate-700' : 'bg-white/80 border border-white/20'
                  } glass-effect`}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Clock className={`w-6 h-6 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                      <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                        Health Overview
                      </h3>
                    </div>
                    <div className="flex items-center gap-4">
                      <motion.button
                        onClick={() => setShowHistory(!showHistory)}
                        className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                          darkMode
                            ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {showHistory ? 'Hide History' : 'Show History'}
                      </motion.button>
                      <motion.button
                        onClick={exportToPDF}
                        className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                          darkMode
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-blue-500 hover:bg-blue-600 text-white'
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Download className="w-4 h-4 inline mr-2" />
                        Export PDF
                      </motion.button>
                    </div>
                  </div>

                  {/* Health Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className={`p-6 rounded-2xl text-center ${
                      darkMode ? 'bg-slate-700/50' : 'bg-slate-50'
                    }`}>
                      <div className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                        {history.length}
                      </div>
                      <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        Total Analyses
                      </p>
                    </div>
                    <div className={`p-6 rounded-2xl text-center ${
                      darkMode ? 'bg-slate-700/50' : 'bg-slate-50'
                    }`}>
                      <div className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                        {history.filter(h => h.urgency === 'LOW').length}
                      </div>
                      <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        Low Urgency Cases
                      </p>
                    </div>
                    <div className={`p-6 rounded-2xl text-center ${
                      darkMode ? 'bg-slate-700/50' : 'bg-slate-50'
                    }`}>
                      <div className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                        {history.length > 0 ? format(new Date(history[0]?.timestamp), 'MMM dd') : 'N/A'}
                      </div>
                      <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        Last Analysis
                      </p>
                    </div>
                  </div>

                  {/* History List */}
                  <AnimatePresence>
                    {showHistory && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-4"
                      >
                        {history.slice(0, 5).map((entry) => (
                          <motion.div
                            key={entry.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`p-6 rounded-2xl border transition-all duration-200 ${
                              darkMode 
                                ? 'bg-slate-700/30 border-slate-600 hover:border-slate-500' 
                                : 'bg-white/50 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-xl ${
                                  darkMode ? URGENCY_LEVELS[entry.urgency].darkColor : URGENCY_LEVELS[entry.urgency].color
                                }`}>
                                  {React.createElement(URGENCY_LEVELS[entry.urgency].icon, { className: "w-5 h-5 text-white" })}
                                </div>
                                <div>
                                  <h4 className={`font-semibold ${darkMode ? 'text-white' : 'text-slate-800'}`}>
                                    {URGENCY_LEVELS[entry.urgency].text}
                                  </h4>
                                  <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                    {format(new Date(entry.timestamp), 'PPp')}
                                  </p>
                                </div>
                              </div>
                              <span className={`text-sm px-3 py-1 rounded-lg ${
                                darkMode ? 'bg-slate-600 text-slate-200' : 'bg-slate-100 text-slate-700'
                              }`}>
                                Severity: {entry.severity}/10
                              </span>
                            </div>
                            <div className="mb-3">
                              <p className={`text-sm font-medium mb-2 ${
                                darkMode ? 'text-slate-300' : 'text-slate-600'
                              }`}>
                                Symptoms:
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {entry.symptoms.map((symptom) => (
                                  <span
                                    key={symptom}
                                    className={`px-2 py-1 rounded-lg text-xs ${
                                      darkMode ? 'bg-slate-600 text-slate-200' : 'bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {symptom}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <p className={`text-sm ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                              {entry.recommendation}
                            </p>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>
          </div>

          {/* Right Side - AI Doctor Chatbot */}
          <div className={`w-96 h-screen flex flex-col ${
            darkMode 
              ? 'bg-gradient-to-b from-slate-800 to-navy-900 border-l border-slate-700' 
              : 'bg-gradient-to-b from-white to-slate-50 border-l border-slate-200'
          } shadow-2xl`}>
            
            {/* AI Doctor Header */}
            <div className={`p-6 border-b ${
              darkMode ? 'border-slate-700' : 'border-slate-200'
            }`}>
              <div className="flex items-center gap-4 mb-4">
                <motion.div 
                  className={`p-3 rounded-full ${
                    darkMode 
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-700' 
                      : 'bg-gradient-to-r from-blue-500 to-indigo-600'
                  } shadow-lg`}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <span className="text-2xl">👨‍⚕️</span>
                </motion.div>
                <div>
                  <h2 className={`text-xl font-bold ${
                    darkMode ? 'text-white' : 'text-slate-800'
                  }`}>
                    AI Doctor
                  </h2>
                  <p className={`text-sm ${
                    darkMode ? 'text-slate-400' : 'text-slate-600'
                  }`}>
                    Your Personal Health Assistant
                  </p>
                </div>
              </div>
              
              <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                darkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-50 text-green-700'
              }`}>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-medium">Online & Ready to Help</span>
              </div>
            </div>

            {/* Chat Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.length === 0 ? (
                <div className={`text-center py-12 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  <div className="text-6xl mb-4">🩺</div>
                  <p className="text-sm mb-2">Hello! I'm your AI Doctor</p>
                  <p className="text-xs opacity-75">Describe your symptoms and I'll help you understand what might be going on.</p>
                </div>
              ) : (
                chatMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className="flex items-start gap-2 max-w-[85%]">
                      {message.sender === 'ai' && (
                        <div className={`p-2 rounded-full ${
                          darkMode 
                            ? 'bg-blue-600' 
                            : 'bg-blue-500'
                        } shadow-md flex-shrink-0`}>
                          <span className="text-sm">👨‍⚕️</span>
                        </div>
                      )}
                      
                      <div
                        className={`px-4 py-3 rounded-2xl ${
                          message.sender === 'user'
                            ? darkMode
                              ? 'bg-navy-600 text-white'
                              : 'bg-navy-500 text-white'
                            : message.isLoading
                            ? darkMode
                              ? 'bg-slate-700 text-slate-200 animate-pulse'
                              : 'bg-slate-100 text-slate-800 animate-pulse'
                            : message.isError
                            ? darkMode
                              ? 'bg-red-900/50 text-red-200 border border-red-700'
                              : 'bg-red-50 text-red-800 border border-red-200'
                            : darkMode
                            ? 'bg-slate-700 text-slate-200'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        <p className="text-sm leading-relaxed">{message.text}</p>
                        {message.timestamp && (
                          <p className={`text-xs mt-2 opacity-60`}>
                            {format(message.timestamp, 'HH:mm')}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {/* Chat Input Area */}
            <div className={`p-4 border-t ${
              darkMode ? 'border-slate-700' : 'border-slate-200'
            }`}>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={userMessage}
                  onChange={(e) => setUserMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Describe your symptoms..."
                  className={`flex-1 px-4 py-3 rounded-xl border transition-all duration-300 ${
                    darkMode
                      ? 'bg-slate-800 border-slate-600 text-white placeholder-slate-400 focus:border-blue-500'
                      : 'bg-white border-slate-300 text-slate-800 placeholder-slate-500 focus:border-blue-500'
                  } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                />
                <motion.button
                  onClick={sendMessage}
                  disabled={!userMessage.trim()}
                  className={`px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    userMessage.trim()
                      ? darkMode
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                      : darkMode
                      ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  } shadow-lg`}
                  whileHover={userMessage.trim() ? { scale: 1.05 } : {}}
                  whileTap={userMessage.trim() ? { scale: 0.95 } : {}}
                >
                  <Send className="w-5 h-5" />
                </motion.button>
              </div>
              
              <p className={`text-xs mt-2 text-center ${
                darkMode ? 'text-slate-500' : 'text-slate-400'
              }`}>
                💡 I can help analyze symptoms and suggest next steps
              </p>
            </div>
          </div>
        </div>
      </div>
      )}

    </>
  );
}