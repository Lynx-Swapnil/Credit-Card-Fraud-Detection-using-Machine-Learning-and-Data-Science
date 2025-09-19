# Credit Card Fraud Detection System

A full-stack web application for real-time credit card fraud detection using machine learning.

## Features

- 🛡️ **ML-Powered Fraud Detection**: Uses PCA + Logistic Regression for accurate predictions
- 🎨 **Modern UI**: Beautiful, responsive interface with dark/light mode
- 📊 **Analytics Dashboard**: Real-time charts and statistics
- 🔄 **Dual Analysis**: Both local risk scoring and ML prediction
- 💾 **History Tracking**: Save and review past transactions
- 📱 **Mobile Responsive**: Works on all devices

## Project Structure

```
NEW ML/
├── index.html              # Main frontend interface
├── style.css               # Styling and UI components
├── app.js                  # Frontend logic and API integration
├── backend/
│   ├── app.py              # Flask API server
│   ├── utils.py            # Preprocessing utilities
│   ├── train_model.py      # Model training script
│   ├── model.pkl           # Trained ML model
│   ├── pca.pkl             # Fitted PCA transformer
│   └── scaler.pkl          # Fitted StandardScaler
└── Materials/              # Datasets and research papers
```

## Setup Instructions (unzip Materials folder first)

### 1. Install Dependencies

```bash
pip install flask flask-cors scikit-learn joblib pandas numpy
```

### 2. Train the Model

```bash
cd backend
python train_model.py
```

### 3. Start the Backend Server

```bash
python app.py
```

The API will be available at `http://localhost:5000`

### 4. Open the Frontend

Open `index.html` in your web browser.

## Usage

### ML Prediction (Recommended)

1. Fill in the **V1-V10** fields with transaction features
2. Enter the **Amount**
3. Click **"🤖 Predict Fraud (ML)"**
4. View the prediction result

### Local Risk Scoring

1. Fill in transaction details (amount, merchant, time, etc.)
2. Click **"🔍 Analyze Transaction"**
3. View risk factors and recommendations

### Test Values

**High Risk (Should predict FRAUD):**
```
V1: 50, V2: -40, V3: 60, V4: -50, V5: 70
V6: -60, V7: 80, V8: -70, V9: 90, V10: -80
Amount: 100000
```

**Low Risk (Should predict NOT FRAUD):**
```
V1: 0.5, V2: -0.3, V3: 0.8, V4: -0.2, V5: 0.6
V6: -0.4, V7: 0.7, V8: -0.1, V9: 0.9, V10: -0.5
Amount: 500
```

## Technical Details

### ML Model
- **Algorithm**: Logistic Regression with PCA
- **Features**: V1-V10 (principal components) + Amount
- **Class Weights**: Balanced to handle imbalanced fraud data
- **Accuracy**: ~99.4% on test set

### API Endpoints
- `GET /`: Health check
- `POST /predict`: Fraud prediction endpoint

### Frontend Features
- Real-time form validation
- Loading states
- Error handling
- Local storage for history
- Responsive design

## Troubleshooting

### Backend Issues
- Ensure all dependencies are installed
- Check that model files exist in `backend/`
- Verify the dataset path in `train_model.py`

### Frontend Issues
- Clear browser cache if UI doesn't update
- Check browser console for JavaScript errors
- Ensure backend is running on `localhost:5000`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes. Use responsibly. 


