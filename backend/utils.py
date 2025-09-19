import numpy as np
import joblib

# Load fitted PCA and scaler
pca = joblib.load('pca.pkl')
scaler = joblib.load('scaler.pkl')

def preprocess_input(X):
    X_scaled = scaler.transform(X)
    X_pca = pca.transform(X_scaled)
    return X_pca