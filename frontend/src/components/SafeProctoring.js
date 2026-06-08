// src/components/SafeProctoring.js
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import SafeProctoringService from '../services/SafeProctoringService';

const SafeProctoring = ({ 
  examId, 
  userId, 
  onViolation, 
  onWarning, 
  onTabSwitch,
  autoStart = true,
  maxWarnings = 5,
  onDisqualify
}) => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [faceDetected, setFaceDetected] = useState(true);
  const [lookingAway, setLookingAway] = useState(false);
  const [multipleFaces, setMultipleFaces] = useState(false);
  const [voiceDetected, setVoiceDetected] = useState(false);
  const [violations, setViolations] = useState([]);
  const [warningCount, setWarningCount] = useState(0);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  
  const webcamRef = useRef(null);
  const monitoringStarted = useRef(false);

  // Initialize camera
  const initCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const stream = await SafeProctoringService.initializeCamera();
      setPermissionGranted(true);
      
      if (webcamRef.current && webcamRef.current.video) {
        webcamRef.current.video.srcObject = stream;
        setCameraReady(true);
      }
      return true;
    } catch (error) {
      console.error('Camera init error:', error);
      setCameraError(error.message);
      return false;
    }
  }, []);

  // Handle detection results
  const handleDetection = useCallback((result) => {
    if (result.type === 'detection') {
      setFaceDetected(result.hasFace);
      setLookingAway(result.isLookingAway);
      setMultipleFaces(result.faceCount > 1);
      
      if (result.violations && result.violations.length > 0) {
        const newViolations = result.violations.filter(v => 
          !violations.some(existing => existing.id === v.id)
        );
        
        if (newViolations.length > 0) {
          setViolations(prev => [...prev, ...newViolations]);
          
          newViolations.forEach(v => {
            if (onViolation) onViolation(v);
          });
        }
      }
    } else if (result.type === 'violation') {
      const newViolation = result.data;
      setViolations(prev => [...prev, newViolation]);
      
      if (onViolation) onViolation(newViolation);
      
      const newWarningCount = SafeProctoringService.getWarningCount();
      setWarningCount(newWarningCount);
      
      if (onWarning) onWarning({ count: newWarningCount, violation: newViolation });
      
      // Check for disqualification
      if (newWarningCount >= maxWarnings && onDisqualify) {
        onDisqualify({ reason: 'Maximum warnings exceeded', violations: violations });
      }
    }
  }, [violations, onViolation, onWarning, onDisqualify, maxWarnings]);

  // Start monitoring
  const startMonitoring = useCallback(async () => {
    if (monitoringStarted.current) return;
    
    if (!cameraReady) {
      const success = await initCamera();
      if (!success) return;
    }
    
    // Initialize voice detection
    await SafeProctoringService.initializeVoiceDetection();
    
    // Start monitoring
    SafeProctoringService.startMonitoring(handleDetection, null, {
      detectionInterval: 1500,
      voiceInterval: 2000,
      enableVoiceDetection: true
    });
    
    setIsMonitoring(true);
    monitoringStarted.current = true;
  }, [cameraReady, initCamera, handleDetection]);

  // Stop monitoring
  const stopMonitoring = useCallback(() => {
    SafeProctoringService.stopMonitoring();
    setIsMonitoring(false);
    monitoringStarted.current = false;
  }, []);

  // Reset violations
  const resetViolations = useCallback(() => {
    SafeProctoringService.resetViolations();
    setViolations([]);
    setWarningCount(0);
  }, []);

  // Auto-start effect
  useEffect(() => {
    if (autoStart) {
      startMonitoring();
    }
    
    return () => {
      stopMonitoring();
      SafeProctoringService.cleanup();
    };
  }, [autoStart, startMonitoring, stopMonitoring]);

  // Tab switch detection effect
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && isMonitoring) {
        if (onTabSwitch) onTabSwitch();
        setWarningCount(prev => {
          const newCount = prev + 1;
          if (newCount >= maxWarnings && onDisqualify) {
            onDisqualify({ reason: 'Tab switch detected', violations });
          }
          return newCount;
        });
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isMonitoring, onTabSwitch, onDisqualify, maxWarnings, violations]);

  const videoConstraints = {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: 'user'
  };

  if (cameraError) {
    return (
      <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
        <i className="fas fa-exclamation-triangle text-red-500 text-2xl mb-2"></i>
        <p className="text-red-400 text-sm mb-3">{cameraError}</p>
        <button
          onClick={initCamera}
          className="px-4 py-2 bg-purple-500 rounded-lg text-white text-sm font-semibold hover:bg-purple-600 transition"
        >
          <i className="fas fa-sync-alt mr-1"></i> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="safe-proctoring">
      {/* Webcam Feed */}
      <div className="relative rounded-xl overflow-hidden" style={{ background: '#000', aspectRatio: '4/3' }}>
        <Webcam
          ref={webcamRef}
          audio={false}
          videoConstraints={videoConstraints}
          className="w-full h-full object-cover"
          style={{ transform: 'scaleX(-1)' }}
          onUserMedia={() => setCameraReady(true)}
          onUserMediaError={(err) => setCameraError(err.message)}
        />
        
        {/* Status Overlay */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
          <div className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2" 
               style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
            <span className={`w-2 h-2 rounded-full ${isMonitoring ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
            {isMonitoring ? '🔒 Proctoring Active' : 'Proctoring Inactive'}
          </div>
          
          {warningCount > 0 && (
            <div className="px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2"
                 style={{ background: 'rgba(245, 158, 11, 0.9)', backdropFilter: 'blur(4px)' }}>
              <i className="fas fa-exclamation-triangle"></i>
              Warnings: {warningCount}/{maxWarnings}
            </div>
          )}
        </div>
        
        {/* Warning overlay when looking away */}
        {lookingAway && isMonitoring && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="px-4 py-2 rounded-lg bg-yellow-500 text-black text-sm font-semibold animate-pulse">
              ⚠️ Please face the camera
            </div>
          </div>
        )}
      </div>
      
      {/* Status Indicators */}
      <div className="grid grid-cols-4 gap-2 mt-3">
        <div className="p-2 rounded-lg text-center" style={{ background: 'var(--bg-tertiary)' }}>
          <i className="fas fa-user text-sm" style={{ color: faceDetected ? '#10b981' : '#ef4444' }}></i>
          <p className="text-xs mt-1" style={{ color: faceDetected ? '#10b981' : '#ef4444' }}>
            {faceDetected ? 'Face OK' : 'No Face'}
          </p>
        </div>
        
        <div className="p-2 rounded-lg text-center" style={{ background: 'var(--bg-tertiary)' }}>
          <i className="fas fa-eye text-sm" style={{ color: !lookingAway ? '#10b981' : '#f59e0b' }}></i>
          <p className="text-xs mt-1" style={{ color: !lookingAway ? '#10b981' : '#f59e0b' }}>
            {lookingAway ? 'Away' : 'Focus'}
          </p>
        </div>
        
        <div className="p-2 rounded-lg text-center" style={{ background: 'var(--bg-tertiary)' }}>
          <i className="fas fa-users text-sm" style={{ color: !multipleFaces ? '#10b981' : '#ef4444' }}></i>
          <p className="text-xs mt-1" style={{ color: !multipleFaces ? '#10b981' : '#ef4444' }}>
            {multipleFaces ? 'Multi' : 'Single'}
          </p>
        </div>
        
        <div className="p-2 rounded-lg text-center" style={{ background: 'var(--bg-tertiary)' }}>
          <i className="fas fa-microphone text-sm" style={{ color: !voiceDetected ? '#10b981' : '#f59e0b' }}></i>
          <p className="text-xs mt-1" style={{ color: !voiceDetected ? '#10b981' : '#f59e0b' }}>
            {voiceDetected ? 'Voice' : 'Silent'}
          </p>
        </div>
      </div>
      
      {/* Violations List */}
      {violations.length > 0 && (
        <div className="mt-3 p-2 rounded-lg" style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <div className="max-h-24 overflow-y-auto">
            {violations.slice(-5).reverse().map((v, idx) => (
              <div key={idx} className="text-xs py-1 flex justify-between items-center" style={{ color: 'var(--text-secondary)' }}>
                <span>
                  {v.type === 'NO_FACE' && '⚠️ Face not detected'}
                  {v.type === 'MULTIPLE_FACES' && `⚠️ Multiple faces (${v.details})`}
                  {v.type === 'LOOKING_AWAY' && '⚠️ Looking away'}
                  {v.type === 'VOICE_DETECTED' && '🔊 Voice detected'}
                  {v.type === 'TAB_SWITCH' && '⚠️ Tab switched'}
                  {v.type === 'COPY_PASTE' && '⚠️ Copy/Paste attempted'}
                </span>
                <span className="text-tertiary">{v.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Controls (only if not auto-start) */}
      {!autoStart && (
        <div className="flex gap-2 mt-3">
          {!isMonitoring ? (
            <button
              onClick={startMonitoring}
              className="flex-1 py-2 bg-green-500 rounded-lg text-white text-sm font-semibold hover:bg-green-600 transition"
            >
              <i className="fas fa-play mr-1"></i> Start
            </button>
          ) : (
            <button
              onClick={stopMonitoring}
              className="flex-1 py-2 bg-red-500 rounded-lg text-white text-sm font-semibold hover:bg-red-600 transition"
            >
              <i className="fas fa-stop mr-1"></i> Stop
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SafeProctoring;