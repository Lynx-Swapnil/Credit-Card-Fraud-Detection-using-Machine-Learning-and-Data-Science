from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
from utils import preprocess_input

app = Flask(__name__)
CORS(app)

# Load the trained model
model = joblib.load('model.pkl')

@app.route('/')
def home():
    return "Fraud Detection API is running!"

@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    if not data or 'features' not in data:
        return jsonify({'error': 'Missing features in request'}), 400
    try:
        features = np.array([data['features']]).astype(float)
        print(f"Received features: {features}")
        
        processed = preprocess_input(features)
        print(f"Processed features: {processed}")
        
        prediction = model.predict(processed)
        result = int(prediction[0])
        print(f"Prediction result: {result} ({'FRAUD' if result == 1 else 'NOT FRAUD'})")
        
        return jsonify({'prediction': result})
    except Exception as e:
        print(f"Error in prediction: {e}")
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True)