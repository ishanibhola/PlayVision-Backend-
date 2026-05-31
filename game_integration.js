/**
 * GameLab Integration Layer
 * Connects EyeGestures → Feature Extraction → API → Game Logic
 * 
 * Usage in your GameLab game:
 *   const monitor = new DepressionDetectionMonitor({
 *       apiUrl: 'http://localhost:5000',
 *       predictionInterval: 3000
 *   });
 *   monitor.startSession();
 */

class DepressionDetectionMonitor {
    constructor(config = {}) {
        // Configuration
        this.apiUrl = config.apiUrl || 'http://localhost:5000';
        this.predictionInterval = config.predictionInterval || 3000;  // ms
        this.onPredictionCallback = config.onPrediction || null;
        this.onErrorCallback = config.onError || null;
        this.modelChoice = config.model || 'random_forest';
        
        // Feature extractor
        this.extractor = new EyeTrackingFeatureExtractor(4000);  // 4-second window
        
        // State tracking
        this.isMonitoring = false;
        this.predictionTimer = null;
        this.sessionId = this.generateSessionId();
        this.predictions = [];
        this.lastPrediction = null;
        
        // Eye gestures integration
        this.eyeGestures = null;
        this.riskLevel = 0;  // 0=healthy, 1=at-risk
    }

    /**
     * Initialize eye tracking
     */
    initializeEyeTracking(canvasElement) {
        return new Promise((resolve, reject) => {
            try {
                this.eyeGestures = new EyeGestures({
                    headCanvas: canvasElement,
                    guiState: 'OPEN',
                    callback: (predictions, timestamp) => {
                        this.processEyeGesturesData(predictions, timestamp);
                    },
                    onSuccess: () => {
                        console.log('✅ Eye tracking initialized');
                        resolve();
                    },
                    onError: (error) => {
                        console.error('❌ Eye tracking initialization failed:', error);
                        reject(error);
                    }
                });
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Process raw EyeGestures data and convert to feature format
     */
    processEyeGesturesData(eyePredictions, timestamp) {
        if (!eyePredictions) return;

        // Extract relevant data from EyeGestures output
        // Format depends on your EyeGestures version
        const eyeData = {
            type: 'raw',
            timestamp,
            pupilLeft: eyePredictions.pupilLeft || eyePredictions.pupilleft,
            pupilRight: eyePredictions.pupilRight || eyePredictions.pupilright,
            x: eyePredictions.x || 0,
            y: eyePredictions.y || 0,
            raw: eyePredictions
        };

        // Detect eye events
        this.detectEyeEvents(eyeData);
        
        // Add to feature extractor
        this.extractor.addEyeData(eyeData);
    }

    /**
     * Detect specific eye events (blinks, saccades, fixations)
     */
    detectEyeEvents(eyeData) {
        // This would be enhanced with actual event detection logic
        // For now, we're collecting continuous data
        
        if (eyeData.raw.blink) {
            this.extractor.addEyeData({type: 'blink', timestamp: eyeData.timestamp});
        }
    }

    /**
     * Start monitoring session
     */
    async startSession() {
        console.log('🎮 Starting depression detection monitoring session');
        this.isMonitoring = true;
        this.extractor.reset();
        this.predictions = [];
        
        // Start periodic predictions
        this.predictionTimer = setInterval(() => {
            this.sendPredictionRequest();
        }, this.predictionInterval);
    }

    /**
     * Send feature vector to API for prediction
     */
    async sendPredictionRequest() {
        if (!this.isMonitoring) return;

        try {
            const features = this.extractor.extractFeatures();
            
            // Skip if insufficient data
            if (features.every(f => f === 0)) {
                console.warn('⚠️  Insufficient eye-tracking data for prediction');
                return;
            }

            const response = await fetch(`${this.apiUrl}/predict`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    features: features,
                    model: this.modelChoice
                })
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const result = await response.json();
            this.handlePredictionResult(result);

        } catch (error) {
            console.error('❌ Prediction request failed:', error);
            if (this.onErrorCallback) {
                this.onErrorCallback(error);
            }
        }
    }

    /**
     * Process prediction result from API
     */
    handlePredictionResult(result) {
        this.lastPrediction = {
            timestamp: new Date(),
            ...result
        };

        this.predictions.push(this.lastPrediction);

        // Determine risk level
        this.updateRiskLevel();

        // Call user callback
        if (this.onPredictionCallback) {
            this.onPredictionCallback(this.lastPrediction);
        }

        console.log(`📊 Prediction: ${result.prediction_label} (${result.confidence})`);
    }

    /**
     * Determine overall risk level based on recent predictions
     */
    updateRiskLevel() {
        if (this.predictions.length === 0) return;

        // Look at last 5 predictions for trend
        const recentPredictions = this.predictions.slice(-5);
        const depressionCount = recentPredictions.filter(p => p.prediction === 1).length;
        
        // Risk level = percentage of recent predictions showing depression
        this.riskLevel = depressionCount / recentPredictions.length;

        // Trigger game adaptations based on risk level
        this.triggerGameAdaptations();
    }

    /**
     * Trigger game logic based on depression risk detection
     */
    triggerGameAdaptations() {
        const riskThreshold = 0.6;  // 60% of recent predictions show depression

        if (this.riskLevel > riskThreshold) {
            // Depressive indicators detected
            console.log('⚠️  Depression indicators detected - adjusting game');
            this.onHighRisk();
        } else if (this.riskLevel < 0.4) {
            // Healthy engagement
            this.onLowRisk();
        }
    }

    /**
     * Called when depression risk is high
     * Override this in your game to customize behavior
     */
    onHighRisk() {
        // Example adaptations:
        // - Reduce game difficulty
        // - Show supportive messages
        // - Reduce animation speed
        // - Alert educators/parents
        
        if (window.gameLogic && typeof window.gameLogic.reduceGameDifficulty === 'function') {
            window.gameLogic.reduceGameDifficulty();
        }
    }

    /**
     * Called when risk is low (healthy engagement)
     */
    onLowRisk() {
        if (window.gameLogic && typeof window.gameLogic.raiseGameDifficulty === 'function') {
            window.gameLogic.raiseGameDifficulty();
        }
    }

    /**
     * Stop monitoring
     */
    stopSession() {
        console.log('🛑 Stopping depression detection monitoring');
        this.isMonitoring = false;
        clearInterval(this.predictionTimer);
    }

    /**
     * Get session statistics
     */
    getSessionStats() {
        const healthyCount = this.predictions.filter(p => p.prediction === 0).length;
        const depressedCount = this.predictions.filter(p => p.prediction === 1).length;
        const avgConfidence = this.predictions.length > 0 
            ? this.predictions.reduce((sum, p) => sum + p.confidence, 0) / this.predictions.length
            : 0;

        return {
            sessionId: this.sessionId,
            totalPredictions: this.predictions.length,
            healthyPredictions: healthyCount,
            depressedPredictions: depressedCount,
            depressedPercentage: (depressedCount / (this.predictions.length || 1) * 100).toFixed(2),
            averageConfidence: avgConfidence.toFixed(3),
            riskLevel: (this.riskLevel * 100).toFixed(2),
            debugInfo: this.extractor.getDebugInfo()
        };
    }

    /**
     * Export session data for analysis
     */
    exportSessionData() {
        return {
            sessionId: this.sessionId,
            startTime: new Date(Date.now() - this.extractor.sessionDurationMs),
            predictions: this.predictions,
            stats: this.getSessionStats()
        };
    }

    /**
     * Generate unique session ID
     */
    generateSessionId() {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}

// ============================================================================
// EXAMPLE GAMELAB INTEGRATION CODE
// ============================================================================

/*
// In your GameLab game initialization:

let depressionMonitor;

// Initialize when page loads
window.addEventListener('DOMContentLoaded', async () => {
    // Create monitor instance
    depressionMonitor = new DepressionDetectionMonitor({
        apiUrl: 'http://localhost:5000',
        predictionInterval: 3000,  // Check every 3 seconds
        model: 'random_forest',     // Use random forest model
        
        // Callback when prediction is made
        onPrediction: (prediction) => {
            console.log('Prediction received:', prediction);
            // Update UI with current prediction
            updatePredictionUI(prediction);
        },
        
        // Callback on error
        onError: (error) => {
            console.error('Monitoring error:', error);
            // Gracefully handle error in game
        }
    });

    // Initialize eye tracking (assuming you have a canvas element)
    try {
        await depressionMonitor.initializeEyeTracking(document.getElementById('canvas'));
        
        // Start monitoring when user starts playing
        document.getElementById('playButton').addEventListener('click', () => {
            depressionMonitor.startSession();
        });
        
        // Stop monitoring when game ends
        document.getElementById('endGameButton').addEventListener('click', () => {
            depressionMonitor.stopSession();
            
            // Get and display session statistics
            const stats = depressionMonitor.getSessionStats();
            console.log('Session Stats:', stats);
            showResultsScreen(stats);
        });
        
    } catch (error) {
        console.error('Failed to initialize eye tracking:', error);
        alert('Eye tracking initialization failed. Please check your webcam permissions.');
    }
});

// Custom game logic functions
window.gameLogic = {
    reduceGameDifficulty: function() {
        // Slow down game
        gameSpeed = Math.max(1, gameSpeed - 0.5);
        // Show supportive message
        showMessage('Take your time! 💚');
    },
    
    raiseGameDifficulty: function() {
        // Speed up game
        gameSpeed = Math.min(10, gameSpeed + 0.5);
    }
};

// UI update function
function updatePredictionUI(prediction) {
    const indicator = document.getElementById('riskIndicator');
    if (prediction.prediction === 1) {
        indicator.style.backgroundColor = '#FFA500';  // Orange - at risk
        indicator.title = `Stress detected (confidence: ${prediction.confidence})`;
    } else {
        indicator.style.backgroundColor = '#00FF00';  // Green - healthy
        indicator.title = `Healthy engagement (confidence: ${prediction.confidence})`;
    }
}

// Results screen
function showResultsScreen(stats) {
    alert(`
        Session Complete! 🎉
        
        Total Predictions: ${stats.totalPredictions}
        Healthy: ${stats.healthyPredictions}
        At Risk: ${stats.depressedPredictions}
        Risk Level: ${stats.riskLevel}%
    `);
}
*/

// Export for use in modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DepressionDetectionMonitor;
}
