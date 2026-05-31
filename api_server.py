"""
Flask API Server for Depression Detection Model
Serves predictions to your JavaScript game in real-time

Usage:
    pip install flask flask-cors numpy scikit-learn joblib
    python api_server.py

Then access predictions at:
    POST http://localhost:5000/predict
    
Example request body:
    {
        "features": [val1, val2, ..., val21]  // 21 eye-tracking metrics
    }

Example response:
    {
        "prediction": 0,                       // 0=Healthy, 1=Depressed
        "confidence": 0.85,                    // Confidence score
        "model": "random_forest",              // Model used
        "timestamp": "2026-05-31T10:30:00Z"
    }
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import json
import numpy as np
from datetime import datetime
import os

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for web games

# Global variables for models
models = {}
scaler = None
model_metadata = {}

def load_models():
    """Load all trained models and scaler."""
    global models, scaler, model_metadata
    
    try:
        # Load metadata
        with open('models/model_metadata.json', 'r') as f:
            model_metadata = json.load(f)
        
        # Load scaler for normalization
        scaler = joblib.load('models/robust_scaler.joblib')
        print(f"✅ Loaded RobustScaler with {model_metadata['num_features']} features")
        
        # Load each model
        for model_name in ['random_forest', 'svm', 'gradient_boosting', 'mlp']:
            filepath = f'models/{model_name}_model.joblib'
            if os.path.exists(filepath):
                models[model_name] = joblib.load(filepath)
                print(f"✅ Loaded {model_name} model")
            else:
                print(f"⚠️  {filepath} not found - run export_models.py first")
        
        if not models:
            raise Exception("No models loaded! Run export_models.py to generate models.")
            
    except Exception as e:
        print(f"❌ Error loading models: {e}")
        raise

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'models_loaded': list(models.keys()),
        'timestamp': datetime.utcnow().isoformat()
    }), 200

@app.route('/predict', methods=['POST', 'OPTIONS'])
def predict():
    """
    Real-time prediction endpoint.
    
    Expected JSON payload:
    {
        "features": [float, float, ..., float],  // Must be exactly 21 values
        "model": "random_forest"  // Optional, defaults to random_forest
    }
    """
    
    # Handle CORS preflight requests
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        # Parse request
        data = request.get_json()
        
        if not data or 'features' not in data:
            return jsonify({
                'error': 'Missing "features" field in request body',
                'expected': 'features should be an array of 21 float values'
            }), 400
        
        features = data.get('features', [])
        model_choice = data.get('model', 'random_forest')
        
        # Validate feature count
        if len(features) != model_metadata.get('num_features', 21):
            return jsonify({
                'error': f'Expected {model_metadata.get("num_features", 21)} features, got {len(features)}',
                'features_required': model_metadata.get('num_features', 21)
            }), 400
        
        # Check if model exists
        if model_choice not in models:
            return jsonify({
                'error': f'Model "{model_choice}" not found',
                'available_models': list(models.keys())
            }), 400
        
        # Convert to numpy array and normalize
        features_array = np.array(features).reshape(1, -1)
        features_normalized = scaler.transform(features_array)
        
        # Get model and make prediction
        model = models[model_choice]
        prediction = model.predict(features_normalized)[0]
        
        # Get confidence (probability)
        if hasattr(model, 'predict_proba'):
            probabilities = model.predict_proba(features_normalized)[0]
            confidence = float(max(probabilities))
        else:
            confidence = float(model.decision_function(features_normalized)[0])
            confidence = 1.0 / (1.0 + np.exp(-confidence))  # Sigmoid approximation
        
        # Return prediction
        response = {
            'prediction': int(prediction),
            'prediction_label': model_metadata['class_labels'][int(prediction)],
            'confidence': round(confidence, 3),
            'model': model_choice,
            'timestamp': datetime.utcnow().isoformat(),
            'features_received': len(features)
        }
        
        return jsonify(response), 200
    
    except Exception as e:
        return jsonify({
            'error': str(e),
            'type': type(e).__name__
        }), 500

@app.route('/batch-predict', methods=['POST'])
def batch_predict():
    """
    Batch prediction for multiple samples at once.
    
    Expected JSON payload:
    {
        "samples": [
            [float, float, ..., float],  // Sample 1 (21 features)
            [float, float, ..., float],  // Sample 2 (21 features)
            ...
        ],
        "model": "random_forest"  // Optional
    }
    """
    try:
        data = request.get_json()
        samples = data.get('samples', [])
        model_choice = data.get('model', 'random_forest')
        
        if not samples:
            return jsonify({'error': 'No samples provided'}), 400
        
        if model_choice not in models:
            return jsonify({'error': f'Model "{model_choice}" not found'}), 400
        
        # Process all samples
        features_array = np.array(samples)
        features_normalized = scaler.transform(features_array)
        
        model = models[model_choice]
        predictions = model.predict(features_normalized)
        
        results = []
        for idx, pred in enumerate(predictions):
            results.append({
                'sample_id': idx,
                'prediction': int(pred),
                'prediction_label': model_metadata['class_labels'][int(pred)]
            })
        
        return jsonify({
            'samples_processed': len(predictions),
            'predictions': results,
            'timestamp': datetime.utcnow().isoformat()
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/config', methods=['GET'])
def get_config():
    """Get model configuration for client-side setup."""
    return jsonify({
        'num_features': model_metadata.get('num_features', 21),
        'available_models': list(models.keys()),
        'class_labels': model_metadata.get('class_labels', {}),
        'api_version': '1.0'
    }), 200

if __name__ == '__main__':
    print("🚀 Initializing Depression Detection API Server...")
    
    # Load models on startup
    load_models()
    
    # Start Flask development server
    # For production, use: gunicorn -w 4 api_server:app
    app.run(
        host='0.0.0.0',           # Accessible from any IP
        port=5000,
        debug=True,               # Set to False for production
        threaded=True            # Enable threading for concurrent requests
    )
