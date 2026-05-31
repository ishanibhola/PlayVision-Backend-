# Quick Start Guide: Integrating Depression Detection into Your GameLab Game

## Overview
This guide walks you through integrating your trained depression detection model into a JavaScript game with real-time eye-tracking analysis.

## Prerequisites
- Python 3.8+
- Node.js (optional, for local development)
- Webcam-capable computer
- GameLab account
- EyeGestures library (open-source)

---

## Step 1: Export Your Trained Models

### 1.1 Install Dependencies
```bash
pip install -r requirements.txt
```

### 1.2 Export Models to Portable Format
```bash
python export_models.py
```

**Output:**
```
models/
├── random_forest_model.joblib
├── svm_model.joblib
├── gradient_boosting_model.joblib
├── mlp_model.joblib
├── robust_scaler.joblib
├── scaler_params.json
└── model_metadata.json
```

---

## Step 2: Start the Python API Server

The API server handles real-time predictions from your game.

### 2.1 Start Locally (Development)
```bash
python api_server.py
```

Output:
```
🚀 Initializing Depression Detection API Server...
✅ Loaded RobustScaler with 21 features
✅ Loaded random_forest model
✅ Loaded svm_model
✅ Loaded gradient_boosting model
✅ Loaded mlp_model

 * Running on http://0.0.0.0:5000
```

### 2.2 Test the API
```bash
# Health check
curl http://localhost:5000/health

# Get config
curl http://localhost:5000/config

# Make a test prediction (21 dummy features)
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"features": [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21]}'
```

### 2.3 Deploy to Production (Optional)
For production, use Gunicorn:
```bash
gunicorn -w 4 -b 0.0.0.0:5000 api_server:app
```

Or deploy to cloud (Heroku, AWS Lambda, Google Cloud, etc.)

---

## Step 3: Set Up Your GameLab Game

### 3.1 Add Required JavaScript Libraries
In your GameLab HTML file, include:

```html
<!-- Eye Gestures Library -->
<script src="https://cdn.jsdelivr.net/npm/eyegestures@latest"></script>

<!-- Feature Extractor -->
<script src="feature_extractor.js"></script>

<!-- Game Integration Layer -->
<script src="game_integration.js"></script>
```

### 3.2 Basic Game Integration Example

```html
<!DOCTYPE html>
<html>
<head>
    <title>My Depression Detection Game</title>
    <style>
        #gameContainer { width: 800px; height: 600px; border: 1px solid #ccc; }
        #riskIndicator { 
            width: 20px; 
            height: 20px; 
            border-radius: 50%; 
            background-color: #CCC;
            position: absolute;
            top: 10px;
            right: 10px;
        }
    </style>
</head>
<body>
    <div id="riskIndicator"></div>
    <canvas id="canvas" width="320" height="240" style="display:none;"></canvas>
    <div id="gameContainer"></div>
    
    <button id="playButton">Start Game</button>
    <button id="endGameButton">End Game</button>
    <div id="stats"></div>

    <script src="https://cdn.jsdelivr.net/npm/eyegestures@latest"></script>
    <script src="feature_extractor.js"></script>
    <script src="game_integration.js"></script>

    <script>
        let depressionMonitor;
        let gameRunning = false;

        // Initialize on page load
        window.addEventListener('DOMContentLoaded', async () => {
            try {
                // Create depression detection monitor
                depressionMonitor = new DepressionDetectionMonitor({
                    apiUrl: 'http://localhost:5000',  // Your API server
                    predictionInterval: 3000,          // Check every 3 seconds
                    model: 'random_forest',
                    
                    onPrediction: (prediction) => {
                        updateRiskUI(prediction);
                    },
                    
                    onError: (error) => {
                        console.error('Monitoring error:', error);
                        alert('Error in depression detection: ' + error.message);
                    }
                });

                // Initialize eye tracking
                await depressionMonitor.initializeEyeTracking(
                    document.getElementById('canvas')
                );
                console.log('✅ Eye tracking initialized successfully');

            } catch (error) {
                console.error('Failed to initialize:', error);
                alert('Failed to initialize eye tracking. Check console for details.');
            }
        });

        // Start game and monitoring
        document.getElementById('playButton').addEventListener('click', () => {
            if (!gameRunning) {
                gameRunning = true;
                depressionMonitor.startSession();
                console.log('🎮 Game started - monitoring depression indicators');
                document.getElementById('playButton').disabled = true;
            }
        });

        // Stop game and show statistics
        document.getElementById('endGameButton').addEventListener('click', () => {
            if (gameRunning) {
                gameRunning = false;
                depressionMonitor.stopSession();
                
                const stats = depressionMonitor.getSessionStats();
                
                // Display results
                const statsDiv = document.getElementById('stats');
                statsDiv.innerHTML = `
                    <h2>Session Results</h2>
                    <p>Total Predictions: ${stats.totalPredictions}</p>
                    <p>Healthy: ${stats.healthyPredictions}</p>
                    <p>At-Risk Indicators: ${stats.depressedPredictions}</p>
                    <p>Risk Level: ${stats.riskLevel}%</p>
                    <p>Average Confidence: ${stats.averageConfidence}</p>
                `;
                
                console.log('Session Stats:', stats);
                document.getElementById('playButton').disabled = false;
            }
        });

        // Update risk indicator UI
        function updateRiskUI(prediction) {
            const indicator = document.getElementById('riskIndicator');
            if (prediction.prediction === 1) {
                indicator.style.backgroundColor = '#FFA500';  // Orange
                indicator.title = `⚠️ At-Risk (${prediction.confidence})`;
            } else {
                indicator.style.backgroundColor = '#90EE90';  // Green
                indicator.title = `✅ Healthy (${prediction.confidence})`;
            }
        }

        // Game logic functions
        window.gameLogic = {
            reduceGameDifficulty: function() {
                console.log('Reducing difficulty - perceived stress detected');
                // Your custom logic here
            },
            raiseGameDifficulty: function() {
                console.log('Increasing difficulty - healthy engagement');
                // Your custom logic here
            }
        };
    </script>
</body>
</html>
```

---

## Step 4: Test the Integration

### 4.1 Local Testing
1. Start Python API: `python api_server.py`
2. Open your GameLab game in browser
3. Click "Start Game"
4. Perform normal facial movements for 10-20 seconds
5. Check browser console for prediction logs
6. Click "End Game" to see statistics

### 4.2 Troubleshooting

**Problem:** "Eye tracking not initializing"
- Check webcam permissions in browser
- Ensure lighting is adequate
- Check browser console for errors

**Problem:** "API connection error"
- Ensure API server is running on port 5000
- Check CORS settings in api_server.py
- Verify apiUrl matches your server address

**Problem:** "No predictions being made"
- Ensure sufficient eye-tracking data is collected
- Wait at least 4 seconds for initial feature window
- Check that 21 features are being extracted

### 4.3 Monitor API Requests
In terminal where api_server runs:
```
127.0.0.1 - - [31/May/2026 10:30:00] "POST /predict HTTP/1.1" 200
127.0.0.1 - - [31/May/2026 10:30:03] "POST /predict HTTP/1.1" 200
```

---

## Step 5: Deploy to Production

### 5.1 Deploy API to Cloud

**Option A: Heroku**
```bash
# Create Procfile
echo "web: gunicorn -w 4 api_server:app" > Procfile

# Deploy
heroku create your-app-name
git push heroku main
```

**Option B: AWS Lambda + API Gateway**
- Use Zappa framework: `pip install zappa`
- Follow AWS deployment guide

**Option C: Google Cloud Run**
```bash
gcloud run deploy depression-detector \
  --source . \
  --platform managed \
  --region us-central1
```

### 5.2 Update GameLab Integration
```javascript
// In game_integration.js, update API URL
const monitor = new DepressionDetectionMonitor({
    apiUrl: 'https://your-deployed-api.com',  // Use production URL
    // ...
});
```

---

## Step 6: Data Privacy & Ethics

### ⚠️ CRITICAL: Parental Consent
Before deploying with children:
- ✅ Get explicit written consent from parents/guardians
- ✅ Explain data collection and usage clearly
- ✅ Provide opt-out mechanisms
- ✅ Comply with GDPR/COPPA/local regulations

### Data Security
```python
# In api_server.py, add encryption
from cryptography.fernet import Fernet

# Encrypt predictions before storing
cipher = Fernet(key)
encrypted_data = cipher.encrypt(data)
```

### Data Retention
- Store session data securely
- Auto-delete after X days
- Provide data download/export to users
- Implement access controls

---

## Advanced Configuration

### Custom Model Selection
```javascript
// Use different models for specific scenarios
const monitor = new DepressionDetectionMonitor({
    model: 'gradient_boosting',  // Try different models
    // or 'svm', 'mlp', 'random_forest'
});
```

### Batch Predictions (Multiple Samples)
```javascript
// Predict on multiple samples at once
fetch('http://localhost:5000/batch-predict', {
    method: 'POST',
    body: JSON.stringify({
        samples: [
            [f1, f2, ..., f21],  // Sample 1
            [f1, f2, ..., f21],  // Sample 2
        ],
        model: 'random_forest'
    })
});
```

### Custom Risk Thresholds
```javascript
// Adjust sensitivity
depressionMonitor.riskThreshold = 0.7;  // More conservative
// or
depressionMonitor.riskThreshold = 0.4;  // More sensitive
```

---

## Performance Metrics

### Expected Performance
- API response time: 50-200ms
- Feature extraction: 10-50ms
- Overall latency: 100-300ms
- Prediction accuracy: ~85-92% (based on your training data)

### Monitoring
```bash
# Monitor API performance
python -m cProfile api_server.py

# Check resource usage
htop
```

---

## File Structure Summary

```
Your Game Repository/
├── game_integration.js          (provided)
├── feature_extractor.js          (provided)
├── index.html                    (your game)
└── config.js                     (API configuration)

Python Backend/
├── api_server.py                 (provided)
├── export_models.py              (provided)
├── models/
│   ├── random_forest_model.joblib
│   ├── svm_model.joblib
│   ├── mlp_model.joblib
│   ├── gradient_boosting_model.joblib
│   ├── robust_scaler.joblib
│   ├── scaler_params.json
│   └── model_metadata.json
├── requirements.txt              (provided)
├── selectedFeaturesDataset.csv   (your training data)
└── MLTest.py                     (your training script)
```

---

## Support & Next Steps

1. **Test locally first** - Ensure everything works before production
2. **Get IRB/ethics approval** - Required for research with human subjects
3. **Monitor predictions** - Log false positives/negatives for model improvement
4. **Collect user feedback** - Understand how children interact with the system
5. **Iterate** - Retrain models as you collect more data

---

## Emergency Contacts

If you detect high-risk depression indicators:
- Have a plan to connect users with mental health resources
- Provide crisis hotline numbers
- Alert educators/parents according to your consent agreement
- Document all interventions

**National Crisis Line:** 988 (US) | [International Resources](https://findahelpline.com)

---

## Questions?

Refer to:
- `GAME_INTEGRATION_GUIDE.md` - Architecture overview
- `api_server.py` - API documentation in docstrings
- `feature_extractor.js` - Feature computation details
- `game_integration.js` - Integration class methods

Good luck! 🎮🧠💚
