# backend/inference.py
import os
import pickle
import numpy as np
import pandas as pd
import warnings

# suppress sklearn warnings
from sklearn.exceptions import InconsistentVersionWarning
warnings.filterwarnings("ignore", category=InconsistentVersionWarning)
warnings.filterwarnings("ignore", message="X does not have valid feature names")

def predict_severity(
    event_cause: str,
    latitude: float,
    longitude: float,
    start_time: str,    # iso 8601 string
    priority: str
) -> dict:
    """ Runs inference pipeline (loads models, builds features, returns targets) """
    
    # load pickled models from current dir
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

    # parse time and extract cyclical features
    try:
        dt = pd.to_datetime(start_time)
        # fallback to current time if parsing fails
        if pd.isna(dt):
            dt = pd.Timestamp.now()
    except Exception:
        # hard fallback
        dt = pd.Timestamp.now()    
    
    hour = dt.hour
    day_of_week = dt.dayofweek

    hour_sin = np.sin(2 * np.pi * hour / 24.0)
    hour_cos = np.cos(2 * np.pi * hour / 24.0)
    day_sin = np.sin(2 * np.pi * day_of_week / 7.0)
    day_cos = np.cos(2 * np.pi * day_of_week / 7.0)

    # assign traffic zone via k-means
    coords = np.array([[latitude, longitude]])
    zone_label = kmeans.predict(coords)[0]

    # safe label encoding (0 fallback for unseen labels)
    def safe_encode(encoder, label):
        if label in encoder.classes_:
            return encoder.transform([label])[0]
        return 0

    cause_enc = safe_encode(le_cause, event_cause)
    priority_enc = safe_encode(le_priority, priority)

    # build feature dataframe
    feature_dict = {
        'latitude': [latitude], 'longitude': [longitude],
        'traffic_zone': [zone_label],
        'hour_sin': [hour_sin], 'hour_cos': [hour_cos],
        'day_sin': [day_sin], 'day_cos': [day_cos],
        'cause_encoded': [cause_enc], 'priority_encoded': [priority_enc]
    }
    X_input = pd.DataFrame(feature_dict)

    # force exact categorical types to match training state
    X_input['cause_encoded'] = pd.Categorical(X_input['cause_encoded'], categories=le_cause.transform(le_cause.classes_))
    X_input['priority_encoded'] = pd.Categorical(X_input['priority_encoded'], categories=le_priority.transform(le_priority.classes_))
    X_input['traffic_zone'] = pd.Categorical(X_input['traffic_zone'], categories=np.arange(kmeans.n_clusters, dtype=np.int32))

    # run regression
    pred_hours = float(xgb_regressor.predict(X_input)[0])
    
    # convert to minutes with a 5-min floor
    pred_minutes = int(round(pred_hours * 60))
    estimated_duration_minutes = max(5, pred_minutes)

    # get classification prob
    prob_severe = float(calibrated_classifier.predict_proba(X_input)[0][1])

    # return results
    return {
        "severity_score": prob_severe,
        "estimated_duration_minutes": estimated_duration_minutes
    }