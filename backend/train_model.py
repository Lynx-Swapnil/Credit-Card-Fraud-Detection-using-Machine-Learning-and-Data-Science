import pandas as pd
import numpy as np
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
import joblib

# Load data
DATA_PATH = '../Materials/2023/1/creditcard.csv'
df = pd.read_csv(DATA_PATH)

# Features and target - use only V1-V10 + Amount (11 features total)
feature_cols = ['V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8', 'V9', 'V10', 'Amount']
X = df[feature_cols]
y = df['Class']

# Convert to numpy array to avoid feature names
X = X.values

# Standardize features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# PCA (keep all 11 features since we only have 11)
pca = PCA(n_components=11)
X_pca = pca.fit_transform(X_scaled)

# Train/test split
X_train, X_test, y_train, y_test = train_test_split(X_pca, y, test_size=0.2, random_state=42)

# Use Logistic Regression with very aggressive parameters
clf = LogisticRegression(
    max_iter=2000,
    class_weight={0: 1, 1: 100},  # Give fraud class 100x more weight
    random_state=42,
    C=0.1  # Stronger regularization
)
clf.fit(X_train, y_train)

# Evaluate model
train_score = clf.score(X_train, y_train)
test_score = clf.score(X_test, y_test)

# Check predictions on test set
y_pred = clf.predict(X_test)
fraud_predictions = np.sum(y_pred == 1)
total_predictions = len(y_pred)

print(f'Training accuracy: {train_score:.4f}')
print(f'Test accuracy: {test_score:.4f}')
print(f'Fraud predictions on test set: {fraud_predictions}/{total_predictions} ({fraud_predictions/total_predictions*100:.2f}%)')

# Test with some extreme values to verify fraud detection
test_extreme = np.array([[10, -8, 15, -12, 20, -15, 25, -18, 30, -22, 50000]])
test_scaled = scaler.transform(test_extreme)
test_pca = pca.transform(test_scaled)
test_pred = clf.predict(test_pca)
print(f'Extreme test prediction: {"FRAUD" if test_pred[0] == 1 else "NOT FRAUD"}')

# Test with even more extreme values
test_extreme2 = np.array([[50, -40, 60, -50, 70, -60, 80, -70, 90, -80, 100000]])
test_scaled2 = scaler.transform(test_extreme2)
test_pca2 = pca.transform(test_scaled2)
test_pred2 = clf.predict(test_pca2)
print(f'Very extreme test prediction: {"FRAUD" if test_pred2[0] == 1 else "NOT FRAUD"}')

# Save model and PCA
joblib.dump(clf, 'model.pkl')
joblib.dump(pca, 'pca.pkl')
joblib.dump(scaler, 'scaler.pkl')

print('Training complete. Model, PCA, and scaler saved.')