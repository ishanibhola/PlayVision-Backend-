/**
 * Game Configuration Template
 * Configure this file based on your specific deployment needs
 */

// ============================================================================
// API CONFIGURATION
// ============================================================================

const API_CONFIG = {
    // Base URL for the depression detection API
    // For local development: 'http://localhost:5000'
    // For production: 'https://your-api-domain.com'
    apiUrl: process.env.REACT_APP_API_URL || 'http://localhost:5000',
    
    // Model to use for predictions
    // Options: 'random_forest', 'svm', 'gradient_boosting', 'mlp'
    model: 'random_forest',
    
    // Request timeout in milliseconds
    timeout: 10000,
    
    // Enable request logging
    debug: process.env.NODE_ENV !== 'production'
};

// ============================================================================
// MONITORING CONFIGURATION
// ============================================================================

const MONITORING_CONFIG = {
    // Time window for feature extraction (milliseconds)
    windowSize: 4000,  // 4 seconds
    
    // Interval between predictions (milliseconds)
    predictionInterval: 3000,  // 3 seconds
    
    // Number of recent predictions to consider for risk assessment
    riskAssessmentWindow: 5,
    
    // Risk threshold (0.0-1.0)
    // Higher = less sensitive to depression indicators
    riskThreshold: 0.6,
    
    // Minimum required predictions before alerting
    minPredictionsForAlert: 3
};

// ============================================================================
// EYE TRACKING CONFIGURATION
// ============================================================================

const EYE_TRACKING_CONFIG = {
    // Canvas dimensions for eye tracking
    canvasWidth: 320,
    canvasHeight: 240,
    
    // EyeGestures library options
    eyeGesturesOptions: {
        headCanvas: null,  // Will be set dynamically
        guiState: 'OPEN',  // 'OPEN' or 'CLOSED'
        maxPredictionFrequency: 30,  // Hz (predictions per second)
        localStoragePrefix: 'eyegestures_'
    }
};

// ============================================================================
// GAME ADAPTATION CONFIGURATION
// ============================================================================

const GAME_ADAPTATION_CONFIG = {
    // What to do when depression indicators are detected
    onHighRisk: {
        // Reduce difficulty
        reduceDifficulty: true,
        difficultyReduction: 0.3,  // Reduce by 30%
        
        // Show supportive messages
        showSupportiveMessages: true,
        
        // Slow down game speed
        adjustGameSpeed: true,
        speedReduction: 0.7,  // 70% of normal speed
        
        // Alert parents/educators
        alertGuardian: true,
        
        // Extend break time
        breakDuration: 30000  // 30 seconds
    },
    
    // What to do when healthy engagement is detected
    onLowRisk: {
        // Increase difficulty
        increaseDifficulty: true,
        difficultyIncrease: 0.1,  // Increase by 10%
        
        // Increase game speed
        adjustGameSpeed: true,
        speedIncrease: 1.15,  // 115% of normal speed
        
        // Show encouragement
        showEncouragement: true
    }
};

// ============================================================================
// UI/UX CONFIGURATION
// ============================================================================

const UI_CONFIG = {
    // Risk indicator colors
    riskIndicatorColors: {
        healthy: '#90EE90',      // Green
        mild_risk: '#FFD700',    // Gold
        moderate_risk: '#FFA500',  // Orange
        high_risk: '#FF6347'     // Red
    },
    
    // Show/hide UI elements
    showRiskIndicator: true,
    showPredictionCounter: true,
    showDebugInfo: process.env.NODE_ENV !== 'production',
    
    // Messages for different risk levels
    messages: {
        healthy: '✅ Great focus! Keep it up!',
        mild_risk: '⚠️ Take a moment if you need to',
        moderate_risk: '💭 Let\'s take a short break',
        high_risk: '💚 Want to talk to someone?'
    }
};

// ============================================================================
// DATA LOGGING CONFIGURATION
// ============================================================================

const LOGGING_CONFIG = {
    // Enable session data logging
    enableLogging: true,
    
    // Log predictions to console
    logPredictions: process.env.NODE_ENV !== 'production',
    
    // Log API requests
    logApiRequests: process.env.NODE_ENV !== 'production',
    
    // Log feature extraction
    logFeatures: false,  // Disable for performance
    
    // Local storage for session backup
    useLocalStorage: true,
    storageKey: 'depression_detection_session'
};

// ============================================================================
// PRIVACY CONFIGURATION
// ============================================================================

const PRIVACY_CONFIG = {
    // Consent required before monitoring
    requireConsent: true,
    
    // Privacy policy URL
    privacyPolicyUrl: '/privacy-policy',
    
    // Data retention (days)
    dataRetentionDays: 30,
    
    // Auto-delete session data after session
    autoDeleteAfterSession: false,
    
    // Encrypt sensitive data
    encryptData: true,
    
    // Do not log personally identifiable information
    anonymizeData: true
};

// ============================================================================
// PERFORMANCE CONFIGURATION
// ============================================================================

const PERFORMANCE_CONFIG = {
    // Throttle API requests (ms)
    requestThrottle: 500,
    
    // Cache predictions
    cachePredictions: true,
    cacheExpiry: 1000,  // 1 second
    
    // Offline mode (queue requests when offline)
    supportOffline: true,
    
    // Request queue max size
    maxQueueSize: 100,
    
    // Use Web Workers for feature extraction (if available)
    useWebWorkers: false
};

// ============================================================================
// ALERT/NOTIFICATION CONFIGURATION
// ============================================================================

const ALERT_CONFIG = {
    // Alert parents/guardians
    alertParents: {
        enabled: true,
        riskThreshold: 0.8,  // Alert if risk > 80%
        method: 'email'  // 'email', 'sms', 'push'
    },
    
    // Alert educators
    alertEducators: {
        enabled: true,
        riskThreshold: 0.7,
        method: 'notification'
    },
    
    // In-game warnings
    inGameAlerts: {
        show: true,
        position: 'top-center',  // 'top-left', 'top-center', 'top-right', etc.
        duration: 5000  // 5 seconds
    },
    
    // Mental health resource links
    helpResources: [
        {
            name: 'National Crisis Line',
            url: 'https://988lifeline.org',
            description: 'Call 988 for immediate support'
        },
        {
            name: 'Crisis Text Line',
            url: 'https://www.crisistextline.org',
            description: 'Text HOME to 741741'
        }
    ]
};

// ============================================================================
// DEVELOPMENT/TESTING CONFIGURATION
// ============================================================================

const DEV_CONFIG = {
    // Mock mode (for testing without real predictions)
    mockMode: false,
    
    // Simulate predictions
    simulatePredictions: false,
    simulationPattern: [0, 0, 1, 1, 0, 0, 1, 1],  // Pattern to simulate
    
    // Enable profiling
    enableProfiling: false,
    
    // Log all state changes
    logStateChanges: false,
    
    // Test data for development
    testFeatures: [
        1.2, 0.3, -0.5,    // Pupil left
        1.1, 0.2, -0.4,    // Pupil right
        45,                // Fixation count
        12.5, 10.2, 200, 50,  // Fixation X
        150.5, 0.1, -0.2, 15,  // Fixation Y
        8, 12, 450, 150,   // Blinks & saccades
        42.5, 0            // Misc
    ]
};

// ============================================================================
// EXPORT CONFIGURATION
// ============================================================================

export default {
    API: API_CONFIG,
    MONITORING: MONITORING_CONFIG,
    EYE_TRACKING: EYE_TRACKING_CONFIG,
    GAME_ADAPTATION: GAME_ADAPTATION_CONFIG,
    UI: UI_CONFIG,
    LOGGING: LOGGING_CONFIG,
    PRIVACY: PRIVACY_CONFIG,
    PERFORMANCE: PERFORMANCE_CONFIG,
    ALERT: ALERT_CONFIG,
    DEV: DEV_CONFIG
};

// ============================================================================
// ENVIRONMENT-SPECIFIC OVERRIDES
// ============================================================================

// Production overrides
if (process.env.NODE_ENV === 'production') {
    API_CONFIG.apiUrl = 'https://api.depression-detection.com';
    PRIVACY_CONFIG.requireConsent = true;
    DEV_CONFIG.mockMode = false;
    LOGGING_CONFIG.logApiRequests = false;
    LOGGING_CONFIG.logFeatures = false;
}

// Development overrides
if (process.env.NODE_ENV === 'development') {
    LOGGING_CONFIG.logApiRequests = true;
    LOGGING_CONFIG.logFeatures = false;
    UI_CONFIG.showDebugInfo = true;
}

// Testing overrides
if (process.env.NODE_ENV === 'test') {
    API_CONFIG.apiUrl = 'http://localhost:5000';
    DEV_CONFIG.mockMode = true;
    DEV_CONFIG.simulatePredictions = true;
    PRIVACY_CONFIG.requireConsent = false;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get risk level label
 */
export function getRiskLevelLabel(riskPercentage) {
    if (riskPercentage < 0.25) return 'healthy';
    if (riskPercentage < 0.5) return 'mild_risk';
    if (riskPercentage < 0.75) return 'moderate_risk';
    return 'high_risk';
}

/**
 * Get risk level color
 */
export function getRiskLevelColor(riskPercentage) {
    const label = getRiskLevelLabel(riskPercentage);
    return UI_CONFIG.riskIndicatorColors[label] || '#999';
}

/**
 * Get supportive message based on risk level
 */
export function getSupportiveMessage(riskPercentage) {
    const label = getRiskLevelLabel(riskPercentage);
    return UI_CONFIG.messages[label] || 'How are you feeling?';
}
