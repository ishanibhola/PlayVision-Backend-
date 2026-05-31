# Depression Detection Algorithm - Game Integration Guide

## Overview
This guide explains how to integrate the eye-tracking depression detection model into your JavaScript/GameLab game with real-time monitoring.

## Architecture

```
GameLab (JavaScript)
    ↓
EyeGestures Library (Webcam Eye Tracking)
    ↓
Feature Extraction (21 eye-tracking metrics)
    ↓
Python API Server (Model Inference)
    ↓
Real-time Predictions
    ↓
Game Logic Response
```

## Integration Steps

### Phase 1: Model Export & API Setup

**1.1 Export Trained Models**
```bash
# Run the Python script to train models
python MLTest.py

# This generates reporteIEEE.txt with performance metrics
# Then use export_models.py (see next section) to save models
python export_models.py
```

**Models will be saved as:**
- `models/random_forest.joblib` - Best overall performance (typically)
- `models/svm_model.joblib`
- `models/gradient_boosting.joblib`
- `models/mlp_model.joblib`

**1.2 Set Up Python API Server**
Create `api_server.py` (template provided) to:
- Load the trained model
- Normalize incoming feature vectors using RobustScaler
- Return real-time predictions
- Handle CORS for web games

### Phase 2: EyeGestures Integration

**2.1 Initialize Eye Tracking**
```javascript
// In your GameLab game initialization
const eyeGestures = new EyeGestures({
  width: 320,
  height: 240,
  callback: processEyeData  // Called every ~30-60ms
});
```

**2.2 Feature Extraction**
Collect a rolling window of eye data (e.g., 3-5 seconds of gameplay):
- **Pupil Size**: max, skewness, kurtosis (left & right)
- **Fixations**: count, X/Y variance, SD, min/max X, mean/skewness/kurtosis Y
- **Blink Data**: count, rate (blinks/minute)
- **Saccades**: velocity, latency

### Phase 3: Real-time Monitoring

**3.1 Feature Collection Strategy**
```
Gameplay Session
├─ Continuous eye tracking (EyeGestures)
├─ Feature buffering (rolling 4-second window)
├─ Every 2-3 seconds: Send features to API
├─ Receive prediction (0 = Healthy, 1 = Depressed)
└─ Trigger game adaptations if needed
```

**3.2 Adaptive Game Responses**
Examples:
- Adjust difficulty based on stress indicators
- Provide supportive feedback
- Log session data for educators/clinicians
- Alert guardians/educators if risk indicators detected

### Phase 4: Data Pipeline

```
EyeGestures Output (raw data)
    ↓
JavaScript: Aggregate into 21-feature vector
    ↓
HTTP POST to Python API: /predict
    ↓
Python: RobustScaler normalization (MUST match training)
    ↓
Model inference
    ↓
JSON Response: {prediction: 0/1, confidence: 0.0-1.0}
    ↓
GameLab: Conditional logic on result
```

## Required Features (21 total)

### Pupil Size (6)
1. Pupil max (left)
2. Pupil skewness (left)
3. Pupil kurtosis (left)
4. Pupil max (right)
5. Pupil skewness (right)
6. Pupil kurtosis (right)

### Eye Fixations (9)
7. Fixation count
8. Fixation X variance
9. Fixation X SD
10. Fixation X max
11. Fixation X min
12. Fixation Y mean
13. Fixation Y skewness
14. Fixation Y kurtosis
15. Fixation Y SD

### Blinks & Saccades (4)
16. Blink count
17. Blink rate (per minute)
18. Saccade velocity
19. Saccade latency

### Additional (2)
20. Session duration
21. [Reserved for additional feature]

## Critical Implementation Notes

### ⚠️ Normalization is CRITICAL
- All data must be normalized using **RobustScaler** with the SAME parameters used in training
- Save the scaler's min/max values and use them in the API

### ⚠️ Privacy & Ethics
- Parental consent is absolutely required before tracking children's eye movements
- Data should be encrypted in transit and at rest
- Consider GDPR/COPPA compliance
- Display clear opt-in/opt-out mechanisms

### ⚠️ Real-time Performance
- Don't block the game render loop with API calls
- Use async/await or promises for predictions
- Throttle API calls (every 2-3 seconds max)
- Cache predictions if data hasn't changed significantly

## Testing Checklist

- [ ] EyeGestures library correctly captures eye data
- [ ] All 21 features are correctly computed
- [ ] Feature normalization matches training data
- [ ] API server correctly loads and predicts with trained model
- [ ] CORS configured for web game
- [ ] Predictions latency < 200ms
- [ ] Game handles prediction errors gracefully
- [ ] Log data for post-session analysis

## Next Steps

1. **Generate export_models.py** - exports trained models to joblib format
2. **Generate api_server.py** - Flask/FastAPI backend for predictions
3. **Generate feature_extractor.js** - JavaScript feature computation
4. **Generate game_integration.js** - GameLab integration layer
5. **Deploy API** - host Python server (local, cloud, or edge device)
6. **Test end-to-end** - validate predictions in actual gameplay

## Files You'll Need

```
Your Game Directory/
├── index.html (your game)
├── game_integration.js (NEW - connects to API)
├── feature_extractor.js (NEW - computes 21 features)
├── eye_gestures.js (https://github.com/NativeSensors/EyeGestures)
└── config.js (API endpoint configuration)

Server Directory/
├── api_server.py (NEW - Flask/FastAPI)
├── models/
│   ├── random_forest.joblib
│   ├── svm_model.joblib
│   ├── mlp_model.joblib
│   └── gb_model.joblib
├── scaler_params.json (normalization parameters)
└── requirements.txt
```

## Support Resources

- [EyeGestures Documentation](https://github.com/NativeSensors/EyeGestures)
- [GameLab Documentation](https://gamelab.mit.edu/)
- [Flask API Guide](https://flask.palletsprojects.com/)
- [TensorFlow.js Option](https://www.tensorflow.org/js) - alternative for running models directly in browser

---

**Next: Choose which generation templates you need (see IMPLEMENTATION_TEMPLATES.md)**
