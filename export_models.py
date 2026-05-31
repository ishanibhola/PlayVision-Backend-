"""
Export trained models from MLTest.py to portable formats
Run this AFTER your models are trained in MLTest.py
"""

import joblib
import json
import os
import pandas as pd
from sklearn.preprocessing import RobustScaler
from MLTest import ClasificadorDepresion

# Create models directory if it doesn't exist
os.makedirs('models', exist_ok=True)

# Train/load models
depresion_classifier = ClasificadorDepresion(
    archivo="selectedFeaturesDataset.csv",
    reporte="export_report.txt"
)

print("🔄 Training models...")
depresion_classifier.main()

# Access trained models
models = depresion_classifier.modelos
X_train = depresion_classifier.X_train
X_test = depresion_classifier.X_test
y_train = depresion_classifier.y_train
y_test = depresion_classifier.y_test

# Export each model
print("💾 Exporting models...")
model_info = {}

for model_name, model_obj in models.items():
    filepath = f'models/{model_name}_model.joblib'
    joblib.dump(model_obj, filepath)
    print(f"✅ Saved: {filepath}")
    model_info[model_name] = filepath

# Export RobustScaler for normalization
print("🔧 Exporting RobustScaler...")
scaler = RobustScaler()
scaler.fit(X_train)
joblib.dump(scaler, 'models/robust_scaler.joblib')

# Save scaler parameters for documentation
scaler_params = {
    'scale': scaler.scale_.tolist(),
    'center': scaler.center_.tolist(),
    'n_features': int(X_train.shape[1]),
    'quartile_range': [scaler.quantile_range_[0], scaler.quantile_range_[1]]
}

with open('models/scaler_params.json', 'w') as f:
    json.dump(scaler_params, f, indent=2)
print("✅ Saved: models/scaler_params.json")

# Save model metadata
metadata = {
    'models': model_info,
    'scaler': 'models/robust_scaler.joblib',
    'num_features': int(X_train.shape[1]),
    'feature_count': 21,
    'class_labels': {
        0: 'Healthy Control',
        1: 'Depressed'
    },
    'training_samples': {
        'train': int(len(X_train)),
        'test': int(len(X_test))
    }
}

with open('models/model_metadata.json', 'w') as f:
    json.dump(metadata, f, indent=2)
print("✅ Saved: models/model_metadata.json")

print("\n✨ All models exported successfully!")
print("\nTo use in API server, import like this:")
print("  import joblib")
print("  model = joblib.load('models/random_forest_model.joblib')")
print("  scaler = joblib.load('models/robust_scaler.joblib')")
