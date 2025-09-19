// Application Data
const applicationData = {
  "merchant_categories": [
    "Gas Station", "Grocery Store", "Restaurant", "Online Retail", "ATM", 
    "Department Store", "Pharmacy", "Entertainment", "Travel", "Other"
  ],
  "risk_factors": {
    "high_amount": {"threshold": 5000, "points": 40, "description": "Very high transaction amount"},
    "medium_amount": {"threshold": 1000, "points": 20, "description": "High transaction amount"},
    "unusual_time": {"start": 2, "end": 6, "points": 15, "description": "Transaction during unusual hours"},
    "international": {"points": 25, "description": "International transaction"},
    "high_distance": {"threshold": 1000, "points": 20, "description": "Transaction far from home"},
    "high_risk_merchant": {"categories": ["ATM", "Online Retail"], "points": 15, "description": "High-risk merchant category"},
    "weekend": {"points": 5, "description": "Weekend transaction"}
  },
  "risk_levels": {
    "low": {"min": 0, "max": 30, "color": "#28a745", "action": "Approve"},
    "medium": {"min": 31, "max": 60, "color": "#ffc107", "action": "Review"},
    "high": {"min": 61, "max": 100, "color": "#dc3545", "action": "Decline"}
  },
  "sample_scenarios": {
    "suspicious_large": {
      "amount": 8500,
      "merchant": "Online Retail",
      "time": 3,
      "location": "International",
      "distance": 2500,
      "weekend": false,
      "daysSince": 2,
      "accountAge": 24,
      "avgSpending": 2000,
      "numCards": "1",
      "description": "Large international online purchase at unusual hour"
    },
    "normal_grocery": {
      "amount": 85,
      "merchant": "Grocery Store", 
      "time": 14,
      "location": "Domestic",
      "distance": 5,
      "weekend": false,
      "daysSince": 1,
      "accountAge": 36,
      "avgSpending": 1500,
      "numCards": "2",
      "description": "Regular grocery shopping"
    },
    "travel_purchase": {
      "amount": 450,
      "merchant": "Travel",
      "time": 10,
      "location": "International", 
      "distance": 800,
      "weekend": true,
      "daysSince": 3,
      "accountAge": 48,
      "avgSpending": 3000,
      "numCards": "1",
      "description": "Travel-related purchase abroad"
    },
    "atm_withdrawal": {
      "amount": 300,
      "merchant": "ATM",
      "time": 22,
      "location": "Domestic",
      "distance": 15,
      "weekend": true,
      "daysSince": 1,
      "accountAge": 12,
      "avgSpending": 800,
      "numCards": "1",
      "description": "Late night ATM withdrawal"
    }
  }
};

// Global variables
let transactionHistory = [];
let charts = {};
let currentTheme = localStorage.getItem('theme') || 'light';

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing app...');
    initializeApp();
});

function initializeApp() {
    console.log('Initializing application...');
    
    // Load saved data
    loadTransactionHistory();
    
    // Initialize theme
    setTheme(currentTheme);
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize charts after a short delay to ensure DOM is ready
    setTimeout(() => {
        initializeCharts();
        updateAnalytics();
    }, 100);
    
    // Setup form auto-save
    setupAutoSave();
    
    console.log('Application initialized successfully');
}

function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Form submission
    const form = document.getElementById('fraud-detection-form');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
        console.log('Form submit listener added');
    }
    
    // Range inputs
    const timeSlider = document.getElementById('time');
    const distanceSlider = document.getElementById('distance');
    
    if (timeSlider) {
        timeSlider.addEventListener('input', updateTimeDisplay);
        timeSlider.addEventListener('change', updateTimeDisplay);
    }
    
    if (distanceSlider) {
        distanceSlider.addEventListener('input', updateDistanceDisplay);
        distanceSlider.addEventListener('change', updateDistanceDisplay);
    }
    
    // Quick scenario buttons
    document.querySelectorAll('.scenario-btn').forEach(btn => {
        btn.addEventListener('click', handleScenarioClick);
        console.log('Scenario button listener added for:', btn.dataset.scenario);
    });
    
    // Form controls for real-time analysis
    const formInputs = document.querySelectorAll('#fraud-detection-form input, #fraud-detection-form select');
    formInputs.forEach(input => {
        input.addEventListener('input', debounce(performRealTimeAnalysis, 500));
        input.addEventListener('change', debounce(performRealTimeAnalysis, 500));
    });
    
    // Clear form button
    const clearBtn = document.getElementById('clear-form');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearForm);
    }
    
    // Theme toggle
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', toggleTheme);
    }
    
    // History toggle
    const historyBtn = document.getElementById('history-toggle');
    if (historyBtn) {
        historyBtn.addEventListener('click', toggleHistory);
    }
    
    // Result actions
    const saveBtn = document.getElementById('save-result');
    const exportBtn = document.getElementById('export-result');
    
    if (saveBtn) {
        saveBtn.addEventListener('click', saveCurrentResult);
    }
    
    if (exportBtn) {
        exportBtn.addEventListener('click', exportResult);
    }
    
    // Clear history
    const clearHistoryBtn = document.getElementById('clear-history');
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', clearHistory);
    }
    
    // Initial display updates
    updateTimeDisplay();
    updateDistanceDisplay();
    
    console.log('Event listeners setup complete');
}

function handleFormSubmit(event) {
    event.preventDefault();
    console.log('Form submitted, performing analysis...');
    performFraudAnalysis();
}

function handleScenarioClick(event) {
    const scenarioKey = event.target.dataset.scenario;
    console.log('Scenario clicked:', scenarioKey);
    
    const scenario = applicationData.sample_scenarios[scenarioKey];
    
    if (scenario) {
        fillFormWithScenario(scenario);
        // Perform analysis immediately after filling
        setTimeout(() => {
            performFraudAnalysis();
        }, 100);
    }
}

function fillFormWithScenario(scenario) {
    console.log('Filling form with scenario:', scenario);
    
    // Fill all form fields
    const amountField = document.getElementById('amount');
    if (amountField) amountField.value = scenario.amount;
    
    const merchantField = document.getElementById('merchant');
    if (merchantField) merchantField.value = scenario.merchant;
    
    const timeField = document.getElementById('time');
    if (timeField) timeField.value = scenario.time;
    
    const locationField = document.getElementById('location');
    if (locationField) locationField.value = scenario.location;
    
    const distanceField = document.getElementById('distance');
    if (distanceField) distanceField.value = scenario.distance;
    
    const weekendField = document.getElementById('weekend');
    if (weekendField) weekendField.checked = scenario.weekend;
    
    const daysSinceField = document.getElementById('days-since');
    if (daysSinceField) daysSinceField.value = scenario.daysSince;
    
    const accountAgeField = document.getElementById('account-age');
    if (accountAgeField) accountAgeField.value = scenario.accountAge;
    
    const avgSpendingField = document.getElementById('avg-spending');
    if (avgSpendingField) avgSpendingField.value = scenario.avgSpending;
    
    const numCardsField = document.getElementById('num-cards');
    if (numCardsField) numCardsField.value = scenario.numCards;
    
    // Update displays
    updateTimeDisplay();
    updateDistanceDisplay();
    
    console.log('Form filled successfully');
}

function updateTimeDisplay() {
    const timeField = document.getElementById('time');
    const timeDisplay = document.getElementById('time-value');
    
    if (timeField && timeDisplay) {
        const timeValue = parseInt(timeField.value);
        const hour24 = timeValue;
        const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
        const ampm = hour24 >= 12 ? 'PM' : 'AM';
        timeDisplay.textContent = `${hour12}:00 ${ampm}`;
    }
}

function updateDistanceDisplay() {
    const distanceField = document.getElementById('distance');
    const distanceDisplay = document.getElementById('distance-value');
    
    if (distanceField && distanceDisplay) {
        const distance = distanceField.value;
        distanceDisplay.textContent = `${distance} km`;
    }
}

function performFraudAnalysis() {
    console.log('Performing fraud analysis...');
    
    const formData = getFormData();
    console.log('Form data:', formData);
    
    if (!isFormValid(formData)) {
        console.log('Form validation failed');
        alert('Please fill in all required fields (Amount and Merchant Category)');
        return;
    }
    
    const analysis = calculateRiskScore(formData);
    console.log('Analysis result:', analysis);
    
    displayResults(analysis);
    
    // Save to history
    const transaction = {
        ...formData,
        ...analysis,
        timestamp: new Date().toISOString(),
        id: Date.now()
    };
    
    transactionHistory.unshift(transaction);
    saveTransactionHistory();
    updateAnalytics();
    updateHistoryTable();
    
    console.log('Analysis complete, transaction saved');
}

function performRealTimeAnalysis() {
    const formData = getFormData();
    if (!isFormValid(formData)) return;
    
    const analysis = calculateRiskScore(formData);
    displayResults(analysis);
}

function getFormData() {
    return {
        amount: parseFloat(document.getElementById('amount').value) || 0,
        merchant: document.getElementById('merchant').value || '',
        time: parseInt(document.getElementById('time').value) || 12,
        daysSince: parseInt(document.getElementById('days-since').value) || 1,
        location: document.getElementById('location').value || 'Domestic',
        distance: parseInt(document.getElementById('distance').value) || 10,
        weekend: document.getElementById('weekend').checked || false,
        accountAge: parseInt(document.getElementById('account-age').value) || 24,
        avgSpending: parseFloat(document.getElementById('avg-spending').value) || 2000,
        numCards: document.getElementById('num-cards').value || '1'
    };
}

function isFormValid(formData) {
    return formData.amount > 0 && formData.merchant !== '';
}

function calculateRiskScore(data) {
    let score = 0;
    let factors = [];
    const riskFactors = applicationData.risk_factors;
    
    console.log('Calculating risk score for:', data);
    
    // Check amount thresholds
    if (data.amount >= riskFactors.high_amount.threshold) {
        score += riskFactors.high_amount.points;
        factors.push({
            description: riskFactors.high_amount.description,
            points: riskFactors.high_amount.points,
            severity: 'high'
        });
    } else if (data.amount >= riskFactors.medium_amount.threshold) {
        score += riskFactors.medium_amount.points;
        factors.push({
            description: riskFactors.medium_amount.description,
            points: riskFactors.medium_amount.points,
            severity: 'medium'
        });
    }
    
    // Check unusual time
    if (data.time >= riskFactors.unusual_time.start && data.time <= riskFactors.unusual_time.end) {
        score += riskFactors.unusual_time.points;
        factors.push({
            description: riskFactors.unusual_time.description,
            points: riskFactors.unusual_time.points,
            severity: 'medium'
        });
    }
    
    // Check international transaction
    if (data.location === 'International') {
        score += riskFactors.international.points;
        factors.push({
            description: riskFactors.international.description,
            points: riskFactors.international.points,
            severity: 'high'
        });
    }
    
    // Check distance from home
    if (data.distance >= riskFactors.high_distance.threshold) {
        score += riskFactors.high_distance.points;
        factors.push({
            description: riskFactors.high_distance.description,
            points: riskFactors.high_distance.points,
            severity: 'medium'
        });
    }
    
    // Check high-risk merchant
    if (riskFactors.high_risk_merchant.categories.includes(data.merchant)) {
        score += riskFactors.high_risk_merchant.points;
        factors.push({
            description: riskFactors.high_risk_merchant.description,
            points: riskFactors.high_risk_merchant.points,
            severity: 'medium'
        });
    }
    
    // Check weekend transaction
    if (data.weekend) {
        score += riskFactors.weekend.points;
        factors.push({
            description: riskFactors.weekend.description,
            points: riskFactors.weekend.points,
            severity: 'low'
        });
    }
    
    // Determine risk level
    let riskLevel = 'low';
    let riskAction = applicationData.risk_levels.low.action;
    
    if (score >= applicationData.risk_levels.high.min) {
        riskLevel = 'high';
        riskAction = applicationData.risk_levels.high.action;
    } else if (score >= applicationData.risk_levels.medium.min) {
        riskLevel = 'medium';
        riskAction = applicationData.risk_levels.medium.action;
    }
    
    // Calculate confidence level
    const maxFactors = Object.keys(riskFactors).length;
    const confidence = Math.min(100, Math.round((factors.length / maxFactors) * 100) + 20);
    
    console.log('Risk calculation complete:', { score, riskLevel, riskAction, factors: factors.length, confidence });
    
    return {
        score,
        riskLevel,
        riskAction,
        factors,
        confidence
    };
}

function displayResults(analysis) {
    console.log('Displaying results:', analysis);
    
    const resultsCard = document.getElementById('results-card');
    const riskBadge = document.getElementById('risk-badge');
    const riskLevel = document.getElementById('risk-level');
    const riskScore = document.getElementById('risk-score');
    const confidenceFill = document.getElementById('confidence-fill');
    const confidenceText = document.getElementById('confidence-text');
    const recommendationText = document.getElementById('recommendation-text');
    const factorsList = document.getElementById('risk-factors-list');
    
    if (!resultsCard) {
        console.error('Results card not found');
        return;
    }
    
    // Show results card
    resultsCard.style.display = 'block';
    
    // Update risk badge
    if (riskBadge) {
        riskBadge.className = `risk-badge ${analysis.riskLevel}`;
    }
    
    if (riskLevel) {
        riskLevel.textContent = analysis.riskLevel.charAt(0).toUpperCase() + analysis.riskLevel.slice(1) + ' Risk';
    }
    
    if (riskScore) {
        riskScore.textContent = analysis.score;
    }
    
    // Update confidence
    if (confidenceFill) {
        confidenceFill.style.width = `${analysis.confidence}%`;
    }
    
    if (confidenceText) {
        confidenceText.textContent = `${analysis.confidence}%`;
    }
    
    // Update recommendation
    if (recommendationText) {
        recommendationText.textContent = analysis.riskAction;
    }
    
    // Update risk factors
    if (factorsList) {
        factorsList.innerHTML = '';
        if (analysis.factors.length === 0) {
            factorsList.innerHTML = '<div class="risk-factor-item low"><span class="factor-description">No significant risk factors detected</span><span class="factor-points">+0</span></div>';
        } else {
            analysis.factors.forEach(factor => {
                const factorElement = document.createElement('div');
                factorElement.className = `risk-factor-item ${factor.severity}`;
                factorElement.innerHTML = `
                    <span class="factor-description">${factor.description}</span>
                    <span class="factor-points">+${factor.points}</span>
                `;
                factorsList.appendChild(factorElement);
            });
        }
    }
    
    console.log('Results displayed successfully');
}

function clearForm() {
    console.log('Clearing form...');
    const form = document.getElementById('fraud-detection-form');
    if (form) {
        form.reset();
    }
    
    // Reset specific fields
    const timeField = document.getElementById('time');
    if (timeField) timeField.value = 12;
    
    const distanceField = document.getElementById('distance');
    if (distanceField) distanceField.value = 10;
    
    updateTimeDisplay();
    updateDistanceDisplay();
    
    const resultsCard = document.getElementById('results-card');
    if (resultsCard) {
        resultsCard.style.display = 'none';
    }
    
    console.log('Form cleared');
}

function toggleTheme() {
    console.log('Toggling theme from:', currentTheme);
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(currentTheme);
    localStorage.setItem('theme', currentTheme);
    console.log('Theme toggled to:', currentTheme);
}

function setTheme(theme) {
    console.log('Setting theme to:', theme);
    document.documentElement.setAttribute('data-color-scheme', theme);
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.textContent = theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
    }
    
    // Update charts if they exist
    if (Object.keys(charts).length > 0) {
        setTimeout(() => {
            Object.values(charts).forEach(chart => {
                if (chart && chart.update) {
                    chart.update();
                }
            });
        }, 100);
    }
}

function toggleHistory() {
    console.log('Toggling history section...');
    const historySection = document.getElementById('history-section');
    if (historySection) {
        const isVisible = historySection.style.display !== 'none';
        historySection.style.display = isVisible ? 'none' : 'block';
        
        if (!isVisible) {
            updateHistoryTable();
        }
        
        console.log('History section toggled, visible:', !isVisible);
    }
}

function saveCurrentResult() {
    alert('Result saved to transaction history!');
}

function exportResult() {
    const formData = getFormData();
    if (!isFormValid(formData)) {
        alert('Please fill out the form first.');
        return;
    }
    
    const analysis = calculateRiskScore(formData);
    const report = generateReport(formData, analysis);
    
    // Create and download file
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fraud-analysis-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function generateReport(formData, analysis) {
    const timestamp = new Date().toLocaleString();
    
    return `
FRAUD DETECTION ANALYSIS REPORT
Generated: ${timestamp}

TRANSACTION DETAILS:
- Amount: $${formData.amount.toFixed(2)}
- Merchant Category: ${formData.merchant}
- Transaction Time: ${formData.time}:00
- Location: ${formData.location}
- Distance from Home: ${formData.distance} km
- Weekend Transaction: ${formData.weekend ? 'Yes' : 'No'}

RISK ANALYSIS:
- Risk Level: ${analysis.riskLevel.toUpperCase()}
- Risk Score: ${analysis.score}/100
- Confidence Level: ${analysis.confidence}%
- Recommendation: ${analysis.riskAction}

RISK FACTORS DETECTED:
${analysis.factors.length === 0 ? '- No significant risk factors detected' : 
  analysis.factors.map(factor => `- ${factor.description} (+${factor.points} points)`).join('\n')}

This report was generated by the Fraud Detection System.
    `.trim();
}

function loadTransactionHistory() {
    const saved = localStorage.getItem('fraudDetectionHistory');
    if (saved) {
        try {
            transactionHistory = JSON.parse(saved);
            console.log('Loaded transaction history:', transactionHistory.length, 'transactions');
        } catch (e) {
            console.error('Error loading transaction history:', e);
            transactionHistory = [];
        }
    }
}

function saveTransactionHistory() {
    try {
        localStorage.setItem('fraudDetectionHistory', JSON.stringify(transactionHistory));
        console.log('Transaction history saved');
    } catch (e) {
        console.error('Error saving transaction history:', e);
    }
}

function clearHistory() {
    if (confirm('Are you sure you want to clear all transaction history?')) {
        transactionHistory = [];
        saveTransactionHistory();
        updateAnalytics();
        updateHistoryTable();
        console.log('Transaction history cleared');
    }
}

function updateHistoryTable() {
    const tbody = document.getElementById('history-tbody');
    const emptyState = document.getElementById('empty-history');
    
    if (!tbody || !emptyState) return;
    
    if (transactionHistory.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    tbody.innerHTML = transactionHistory.slice(0, 10).map(transaction => {
        const date = new Date(transaction.timestamp).toLocaleDateString();
        return `
            <tr>
                <td>${date}</td>
                <td>$${transaction.amount.toFixed(2)}</td>
                <td>${transaction.merchant}</td>
                <td><span class="risk-level-badge ${transaction.riskLevel}">${transaction.riskLevel}</span></td>
                <td>${transaction.score}</td>
                <td>${transaction.riskAction}</td>
            </tr>
        `;
    }).join('');
    
    console.log('History table updated with', transactionHistory.length, 'transactions');
}

function updateAnalytics() {
    const totalTransactions = transactionHistory.length;
    const highRiskCount = transactionHistory.filter(t => t.riskLevel === 'high').length;
    const fraudRate = totalTransactions > 0 ? Math.round((highRiskCount / totalTransactions) * 100) : 0;
    
    const totalElement = document.getElementById('total-transactions');
    const fraudElement = document.getElementById('fraud-detected');
    const rateElement = document.getElementById('fraud-rate');
    
    if (totalElement) totalElement.textContent = totalTransactions;
    if (fraudElement) fraudElement.textContent = highRiskCount;
    if (rateElement) rateElement.textContent = `${fraudRate}%`;
    
    updateCharts();
    
    console.log('Analytics updated:', { totalTransactions, highRiskCount, fraudRate });
}

function initializeCharts() {
    console.log('Initializing charts...');
    
    try {
        initializeRiskDistributionChart();
        initializeRiskFactorsChart();
        console.log('Charts initialized successfully');
    } catch (error) {
        console.error('Error initializing charts:', error);
    }
}

function initializeRiskDistributionChart() {
    const canvas = document.getElementById('risk-distribution-chart');
    if (!canvas) {
        console.error('Risk distribution chart canvas not found');
        return;
    }
    
    const ctx = canvas.getContext('2d');
    
    charts.riskDistribution = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Low Risk', 'Medium Risk', 'High Risk'],
            datasets: [{
                data: [1, 0, 0], // Default data to show chart structure
                backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            }
        }
    });
    
    console.log('Risk distribution chart created');
}

function initializeRiskFactorsChart() {
    const canvas = document.getElementById('risk-factors-chart');
    if (!canvas) {
        console.error('Risk factors chart canvas not found');
        return;
    }
    
    const ctx = canvas.getContext('2d');
    
    charts.riskFactors = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['High Amount', 'Unusual Time', 'International', 'High Distance'],
            datasets: [{
                label: 'Frequency',
                data: [0, 0, 0, 0],
                backgroundColor: '#1FB8CD',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45
                    }
                }
            }
        }
    });
    
    console.log('Risk factors chart created');
}

function updateCharts() {
    if (!charts.riskDistribution || !charts.riskFactors) return;
    
    updateRiskDistributionChart();
    updateRiskFactorsChart();
}

function updateRiskDistributionChart() {
    if (!charts.riskDistribution) return;
    
    const lowCount = transactionHistory.filter(t => t.riskLevel === 'low').length;
    const mediumCount = transactionHistory.filter(t => t.riskLevel === 'medium').length;
    const highCount = transactionHistory.filter(t => t.riskLevel === 'high').length;
    
    // If no transactions, show default distribution
    if (lowCount === 0 && mediumCount === 0 && highCount === 0) {
        charts.riskDistribution.data.datasets[0].data = [1, 0, 0];
    } else {
        charts.riskDistribution.data.datasets[0].data = [lowCount, mediumCount, highCount];
    }
    
    charts.riskDistribution.update();
}

function updateRiskFactorsChart() {
    if (!charts.riskFactors) return;
    
    const factorCounts = {};
    
    transactionHistory.forEach(transaction => {
        if (transaction.factors) {
            transaction.factors.forEach(factor => {
                factorCounts[factor.description] = (factorCounts[factor.description] || 0) + 1;
            });
        }
    });
    
    const sortedFactors = Object.entries(factorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);
    
    if (sortedFactors.length === 0) {
        charts.riskFactors.data.labels = ['High Amount', 'Unusual Time', 'International', 'High Distance'];
        charts.riskFactors.data.datasets[0].data = [0, 0, 0, 0];
    } else {
        charts.riskFactors.data.labels = sortedFactors.map(([label]) => label);
        charts.riskFactors.data.datasets[0].data = sortedFactors.map(([, count]) => count);
    }
    
    charts.riskFactors.update();
}

function setupAutoSave() {
    // Auto-save form data every 30 seconds
    setInterval(() => {
        const formData = getFormData();
        if (Object.values(formData).some(value => value !== '' && value !== 0)) {
            localStorage.setItem('fraudDetectionFormDraft', JSON.stringify(formData));
        }
    }, 30000);
    
    // Load saved draft on page load
    const savedDraft = localStorage.getItem('fraudDetectionFormDraft');
    if (savedDraft) {
        try {
            const draft = JSON.parse(savedDraft);
            // Only restore if form is empty
            const currentData = getFormData();
            const isEmpty = Object.values(currentData).every(value => value === '' || value === 0 || value === false);
            
            if (isEmpty) {
                // Map draft data to form fields
                if (draft.amount) document.getElementById('amount').value = draft.amount;
                if (draft.merchant) document.getElementById('merchant').value = draft.merchant;
                if (draft.time) document.getElementById('time').value = draft.time;
                if (draft.daysSince) document.getElementById('days-since').value = draft.daysSince;
                if (draft.location) document.getElementById('location').value = draft.location;
                if (draft.distance) document.getElementById('distance').value = draft.distance;
                if (draft.weekend) document.getElementById('weekend').checked = draft.weekend;
                if (draft.accountAge) document.getElementById('account-age').value = draft.accountAge;
                if (draft.avgSpending) document.getElementById('avg-spending').value = draft.avgSpending;
                if (draft.numCards) document.getElementById('num-cards').value = draft.numCards;
                
                updateTimeDisplay();
                updateDistanceDisplay();
            }
        } catch (e) {
            console.error('Error loading form draft:', e);
        }
    }
}

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add: Predict Fraud Button Handler
async function predictFraud(features) {
    const mlPredictBtn = document.getElementById('predict-ml-btn');
    const originalText = mlPredictBtn.textContent;
    
    try {
        // Show loading state
        mlPredictBtn.textContent = '🤖 Predicting...';
        mlPredictBtn.disabled = true;
        
        const response = await fetch('http://localhost:5000/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ features })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        displayPredictionResult(data.prediction);
    } catch (error) {
        console.error('Prediction error:', error);
        alert('Prediction failed: ' + error.message);
    } finally {
        // Restore button state
        mlPredictBtn.textContent = originalText;
        mlPredictBtn.disabled = false;
    }
}

// Add: Display Prediction Result
function displayPredictionResult(result) {
    const mlResultSection = document.getElementById('ml-prediction-result');
    const mlResultText = document.getElementById('ml-result-text');
    
    if (mlResultSection && mlResultText) {
        mlResultSection.style.display = 'block';
        const prediction = result === 1 ? 'Fraud' : 'Not Fraud';
        const color = result === 1 ? '#dc3545' : '#28a745';
        mlResultText.innerHTML = `<h4 style="color: ${color}; margin: 0;">Prediction: ${prediction}</h4>`;
    }
}

// Helper: Collect V1–V10 and Amount from the main form
function collectMLFeaturesFromMainForm() {
    const features = [];
    // Collect V1-V10
    for (let i = 1; i <= 10; i++) {
        const v = document.getElementById('V' + i);
        const value = v ? parseFloat(v.value) : 0;
        if (isNaN(value)) {
            throw new Error(`V${i} must be a valid number`);
        }
        features.push(value);
    }
    // Add Amount as the last feature
    const amount = document.getElementById('amount');
    const amountValue = amount ? parseFloat(amount.value) : 0;
    if (isNaN(amountValue)) {
        throw new Error('Amount must be a valid number');
    }
    features.push(amountValue);
    return features;
}

// Add event listener for ML prediction button
document.addEventListener('DOMContentLoaded', function() {
    const mlPredictBtn = document.getElementById('predict-ml-btn');
    if (mlPredictBtn) {
        mlPredictBtn.addEventListener('click', function() {
            try {
                const features = collectMLFeaturesFromMainForm();
                predictFraud(features);
            } catch (error) {
                alert('Error collecting ML features: ' + error.message);
            }
        });
    }
});