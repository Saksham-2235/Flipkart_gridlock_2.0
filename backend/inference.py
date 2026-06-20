# backend/inference.py
import os
import pickle
import numpy as np
import pandas as pd
import warnings

# --- Suppress harmless Scikit-Learn warnings for a clean terminal ---
from sklearn.exceptions import InconsistentVersionWarning
warnings.filterwarnings("ignore", category=InconsistentVersionWarning)
warnings.filterwarnings("ignore", message="X does not have valid feature names")
# -------------------------------------------------------------------------

def predict_severity(
    event_cause: str,
    latitude: float,
    longitude: float,
    start_time: str,    # ISO 8601 string — e.g., "2026-06-18T00:30:00"
    priority: str
) -> dict:
    """
    Production inference function matching the backend API contract.
    Loads models dynamically, constructs features, and outputs raw targets.
    """
    # 1. Base directory handling to find the pickled weights safely
    model_dir = os.path.dirname(__file__)

    with open(os.path.join(model_dir, 'kmeans_spatial.pkl'), 'rb') as f:
        kmeans = pickle.load(f)
    with open(os.path.join(model_dir, 'label_encoder_cause.pkl'), 'rb') as f:
        le_cause = pickle.load(f)
    with open(os.path.join(model_dir, 'label_encoder_priority.pkl'), 'rb') as f:
        le_priority = pickle.load(f)
    with open(os.path.join(model_dir, 'xgb_regressor.pkl'), 'rb') as f:
        xgb_regressor = pickle.load(f)
    with open(os.path.join(model_dir, 'calibrated_classifier.pkl'), 'rb') as f:
        calibrated_classifier = pickle.load(f)

    # 2. Parse Temporal Data & Compute Cyclical Components
    try:
        dt = pd.to_datetime(start_time)
        # If pandas fails or returns a NaT (Not a Time) object due to bad string formats
        if pd.isna(dt):
            dt = pd.Timestamp.now()
    except Exception:
        # Hard fallback to current operational time if text is unparseable
        dt = pd.Timestamp.now()    
    
    hour = dt.hour
    day_of_week = dt.dayofweek

    hour_sin = np.sin(2 * np.pi * hour / 24.0)
    hour_cos = np.cos(2 * np.pi * hour / 24.0)
    day_sin = np.sin(2 * np.pi * day_of_week / 7.0)
    day_cos = np.cos(2 * np.pi * day_of_week / 7.0)

    # 3. Assign Spatial Zone via saved K-Means model
    coords = np.array([[latitude, longitude]])
    zone_label = kmeans.predict(coords)[0]

    # 4. Handle Categorical Text Encodings safely with a fallback for unseen classes
    def safe_encode(encoder, label):
        if label in encoder.classes_:
            return encoder.transform([label])[0]
        return 0  # Fallback index if frontend sends an unexpected string

    cause_enc = safe_encode(le_cause, event_cause)
    priority_enc = safe_encode(le_priority, priority)

    # 5. Construct input DataFrame matching training feature names exactly
    feature_dict = {
        'latitude': [latitude], 'longitude': [longitude],
        'traffic_zone': [zone_label],
        'hour_sin': [hour_sin], 'hour_cos': [hour_cos],
        'day_sin': [day_sin], 'day_cos': [day_cos],
        'cause_encoded': [cause_enc], 'priority_encoded': [priority_enc]
    }
    X_input = pd.DataFrame(feature_dict)

    # # Force categorical types so XGBoost matches your training state
    # X_input['cause_encoded'] = pd.Categorical(X_input['cause_encoded'], categories=range(len(le_cause.classes_)))
    # X_input['priority_encoded'] = pd.Categorical(X_input['priority_encoded'], categories=range(len(le_priority.classes_)))
    # X_input['traffic_zone'] = pd.Categorical(X_input['traffic_zone'], categories=range(kmeans.n_clusters))

    # Force categorical types so XGBoost matches your training state EXACTLY
    # Extract the exact 64-bit array from the LabelEncoders, and force 32-bit for KMeans
    X_input['cause_encoded'] = pd.Categorical(X_input['cause_encoded'], categories=le_cause.transform(le_cause.classes_))
    X_input['priority_encoded'] = pd.Categorical(X_input['priority_encoded'], categories=le_priority.transform(le_priority.classes_))
    X_input['traffic_zone'] = pd.Categorical(X_input['traffic_zone'], categories=np.arange(kmeans.n_clusters, dtype=np.int32))

    # 6. Run Model Inference
    pred_hours = float(xgb_regressor.predict(X_input)[0])
    
    # Transform hours to minutes, cast to integer, and apply an operational lower bound floor
    pred_minutes = int(round(pred_hours * 60))
    estimated_duration_minutes = max(5, pred_minutes)

    # Get raw float probability (0.0 to 1.0)
    prob_severe = float(calibrated_classifier.predict_proba(X_input)[0][1])

    # 7. Return exactly matching the required dictionary keys
    return {
        "severity_score": prob_severe,
        "estimated_duration_minutes": estimated_duration_minutes
    }