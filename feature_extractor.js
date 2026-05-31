/**
 * Eye Tracking Feature Extractor
 * Converts raw EyeGestures data into 21 features for depression detection model
 * 
 * Features extracted (21 total):
 * 0-2:   Pupil size - max, skewness, kurtosis (left)
 * 3-5:   Pupil size - max, skewness, kurtosis (right)
 * 6:     Fixation count
 * 7-8:   Fixation X - variance, SD
 * 9-10:  Fixation X - max, min
 * 11-13: Fixation Y - mean, skewness, kurtosis
 * 14:    Fixation Y - SD
 * 15:    Blink count
 * 16:    Blink rate (per minute)
 * 17:    Saccade velocity
 * 18:    Saccade latency
 * 19-20: [Reserved for additional metrics]
 */

class EyeTrackingFeatureExtractor {
    constructor(windowSize = 4000) {
        // windowSize in milliseconds (default 4 seconds)
        this.windowSize = windowSize;
        
        // Raw data buffers
        this.pupilDataLeft = [];
        this.pupilDataRight = [];
        this.fixationXCoords = [];
        this.fixationYCoords = [];
        this.blinkTimestamps = [];
        this.saccadeData = [];
        
        // Session tracking
        this.sessionStartTime = Date.now();
        this.isTracking = false;
        
        // Feature vector (21 elements)
        this.currentFeatures = new Array(21).fill(0);
    }

    /**
     * Add raw eye tracking data point from EyeGestures
     */
    addEyeData(eyeData) {
        const timestamp = Date.now();
        const ageMs = timestamp - this.sessionStartTime;
        
        // Remove old data outside window
        this.pruneOldData(ageMs);
        
        // Process different types of events
        if (eyeData.type === 'pupil') {
            this.processPupilData(eyeData, timestamp);
        } else if (eyeData.type === 'fixation') {
            this.processFixationData(eyeData, timestamp);
        } else if (eyeData.type === 'blink') {
            this.processBlinkData(eyeData, timestamp);
        } else if (eyeData.type === 'saccade') {
            this.processSaccadeData(eyeData, timestamp);
        }
    }

    /**
     * Process pupil size data
     */
    processPupilData(eyeData, timestamp) {
        const data = {
            timestamp,
            leftSize: eyeData.pupilLeft || 0,
            rightSize: eyeData.pupilRight || 0
        };
        
        this.pupilDataLeft.push(data.leftSize);
        this.pupilDataRight.push(data.rightSize);
    }

    /**
     * Process fixation events
     */
    processFixationData(eyeData, timestamp) {
        if (eyeData.x !== undefined && eyeData.y !== undefined) {
            this.fixationXCoords.push({timestamp, value: eyeData.x});
            this.fixationYCoords.push({timestamp, value: eyeData.y});
        }
    }

    /**
     * Process blink events
     */
    processBlinkData(eyeData, timestamp) {
        this.blinkTimestamps.push(timestamp);
    }

    /**
     * Process saccade (rapid eye movement) events
     */
    processSaccadeData(eyeData, timestamp) {
        this.saccadeData.push({
            timestamp,
            velocity: eyeData.velocity || 0,
            latency: eyeData.latency || 0
        });
    }

    /**
     * Remove data outside the time window
     */
    pruneOldData(currentTimeMs) {
        const cutoffTime = currentTimeMs - this.windowSize;
        
        this.pupilDataLeft = this.pupilDataLeft.slice(
            -Math.floor(this.pupilDataLeft.length * this.windowSize / 1000)
        );
        this.pupilDataRight = this.pupilDataRight.slice(
            -Math.floor(this.pupilDataRight.length * this.windowSize / 1000)
        );
        
        this.fixationXCoords = this.fixationXCoords.filter(d => d.timestamp > cutoffTime);
        this.fixationYCoords = this.fixationYCoords.filter(d => d.timestamp > cutoffTime);
        this.blinkTimestamps = this.blinkTimestamps.filter(t => t > cutoffTime);
        this.saccadeData = this.saccadeData.filter(d => d.timestamp > cutoffTime);
    }

    /**
     * Compute statistical measures
     */
    computeStats(values) {
        if (values.length === 0) {
            return {
                mean: 0, std: 0, skewness: 0, kurtosis: 0,
                min: 0, max: 0, variance: 0
            };
        }

        const n = values.length;
        const mean = values.reduce((a, b) => a + b, 0) / n;
        const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
        const std = Math.sqrt(variance);

        // Skewness
        const skewness = values.reduce((sum, val) => 
            sum + Math.pow((val - mean) / (std || 1), 3), 0) / n;

        // Kurtosis
        const kurtosis = values.reduce((sum, val) => 
            sum + Math.pow((val - mean) / (std || 1), 4), 0) / n - 3;

        return {
            mean,
            std,
            skewness,
            kurtosis,
            variance,
            min: Math.min(...values),
            max: Math.max(...values)
        };
    }

    /**
     * Extract all 21 features into a feature vector
     */
    extractFeatures() {
        const features = new Array(21).fill(0);

        // Features 0-5: Pupil Size Metrics
        const leftStats = this.computeStats(this.pupilDataLeft);
        const rightStats = this.computeStats(this.pupilDataRight);
        
        features[0] = leftStats.max;          // Pupil max (left)
        features[1] = leftStats.skewness;     // Pupil skewness (left)
        features[2] = leftStats.kurtosis;     // Pupil kurtosis (left)
        features[3] = rightStats.max;         // Pupil max (right)
        features[4] = rightStats.skewness;    // Pupil skewness (right)
        features[5] = rightStats.kurtosis;    // Pupil kurtosis (right)

        // Features 6-14: Fixation Metrics
        const fixX = this.fixationXCoords.map(d => d.value);
        const fixY = this.fixationYCoords.map(d => d.value);
        const fixXStats = this.computeStats(fixX);
        const fixYStats = this.computeStats(fixY);
        
        features[6] = this.fixationXCoords.length;   // Fixation count
        features[7] = fixXStats.variance;             // Fixation X variance
        features[8] = fixXStats.std;                  // Fixation X SD
        features[9] = fixXStats.max;                  // Fixation X max
        features[10] = fixXStats.min;                 // Fixation X min
        features[11] = fixYStats.mean;                // Fixation Y mean
        features[12] = fixYStats.skewness;            // Fixation Y skewness
        features[13] = fixYStats.kurtosis;            // Fixation Y kurtosis
        features[14] = fixYStats.std;                 // Fixation Y SD

        // Features 15-18: Blink & Saccade Metrics
        features[15] = this.blinkTimestamps.length;   // Blink count
        
        // Blink rate per minute
        const sessionDurationMs = Date.now() - this.sessionStartTime;
        const sessionDurationMin = Math.max(sessionDurationMs / 60000, 0.1);
        features[16] = this.blinkTimestamps.length / sessionDurationMin;
        
        // Saccade velocity & latency (average)
        if (this.saccadeData.length > 0) {
            const avgVelocity = this.saccadeData.reduce((sum, s) => sum + s.velocity, 0) / this.saccadeData.length;
            const avgLatency = this.saccadeData.reduce((sum, s) => sum + s.latency, 0) / this.saccadeData.length;
            features[17] = avgVelocity;     // Saccade velocity
            features[18] = avgLatency;      // Saccade latency
        }

        // Features 19-20: Reserved/Additional
        features[19] = sessionDurationMs / 1000;  // Session duration in seconds
        features[20] = 0;  // Reserved

        this.currentFeatures = features;
        return features;
    }

    /**
     * Get the current feature vector
     */
    getFeatures() {
        return this.extractFeatures();
    }

    /**
     * Get raw data for debugging
     */
    getDebugInfo() {
        return {
            pupilSamplesLeft: this.pupilDataLeft.length,
            pupilSamplesRight: this.pupilDataRight.length,
            fixationSamples: this.fixationXCoords.length,
            blinkCount: this.blinkTimestamps.length,
            saccadeSamples: this.saccadeData.length,
            sessionDurationMs: Date.now() - this.sessionStartTime,
            features: this.currentFeatures
        };
    }

    /**
     * Reset extractor for new session
     */
    reset() {
        this.pupilDataLeft = [];
        this.pupilDataRight = [];
        this.fixationXCoords = [];
        this.fixationYCoords = [];
        this.blinkTimestamps = [];
        this.saccadeData = [];
        this.sessionStartTime = Date.now();
        this.currentFeatures = new Array(21).fill(0);
    }
}

// Export for use in game
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EyeTrackingFeatureExtractor;
}
