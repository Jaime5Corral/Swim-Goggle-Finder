// State Management
const appState = {
    userInfo: {
        name: '',
        email: '',
        age: '',
        swimLevel: ''
    },
    currentPhoto: null,
    analysisResults: null,
    allGoggles: goggles,
    filteredGoggles: goggles
};

// DOM Elements - User Info
const nameInput = document.getElementById('name-input');
const emailInput = document.getElementById('email-input');
const ageInput = document.getElementById('age-input');
const swimLevelInput = document.getElementById('swim-level-input');

// DOM Elements - Photo Upload
const fileInput = document.getElementById('file-input');
const uploadArea = document.getElementById('upload-area');
const previewContainer = document.getElementById('preview-container');
const previewImage = document.getElementById('preview-image');
const changePhotoBtn = document.getElementById('change-photo-btn');

// DOM Elements - Submission
const submitBtn = document.getElementById('submit-btn');

// DOM Elements - Steps
const step1 = document.getElementById('step-1');
const step2 = document.getElementById('step-2');
const step3 = document.getElementById('step-3');

// DOM Elements - Results
const displayName = document.getElementById('display-name');
const displayLevel = document.getElementById('display-level');
const faceShapeResult = document.getElementById('face-shape-result');
const faceWidthResult = document.getElementById('face-width-result');
const fitLevelResult = document.getElementById('fit-level-result');

// DOM Elements - Recommendations
const goggleRecommendations = document.getElementById('goggle-recommendations');
const fitFilter = document.getElementById('fit-filter');
const priceFilter = document.getElementById('price-filter');
const startOverBtn = document.getElementById('start-over-btn');

// ==========================================
// FILE UPLOAD HANDLERS
// ==========================================

uploadArea.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        handleFileUpload(file);
    }
});

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) {
        handleFileUpload(file);
    }
});

// Handle File Upload
function handleFileUpload(file) {
    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/gif'];
    if (!validTypes.includes(file.type)) {
        alert('Please upload a PNG, JPG, or GIF image.');
        return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB.');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        appState.currentPhoto = e.target.result;
        previewImage.src = appState.currentPhoto;
        uploadArea.style.display = 'none';
        previewContainer.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

// Change Photo Button
changePhotoBtn.addEventListener('click', () => {
    appState.currentPhoto = null;
    previewContainer.style.display = 'none';
    uploadArea.style.display = 'block';
    fileInput.value = '';
});

// ==========================================
// FORM VALIDATION
// ==========================================

function validateUserInfo() {
    const errors = [];

    if (!nameInput.value.trim()) {
        errors.push('Please enter your name');
    }

    if (!emailInput.value.trim() || !isValidEmail(emailInput.value)) {
        errors.push('Please enter a valid email address');
    }

    if (!ageInput.value || ageInput.value < 1 || ageInput.value > 120) {
        errors.push('Please enter a valid age');
    }

    if (!swimLevelInput.value) {
        errors.push('Please select your swimming level');
    }

    return errors;
}

function validatePhoto() {
    if (!appState.currentPhoto) {
        return 'Please upload a photo';
    }
    return null;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ==========================================
// SUBMIT HANDLER
// ==========================================

submitBtn.addEventListener('click', async () => {
    // Remove any existing error messages
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    // Validate user info
    const infoErrors = validateUserInfo();
    if (infoErrors.length > 0) {
        showError('Please fix the following issues:\n' + infoErrors.map(e => '• ' + e).join('\n'));
        return;
    }

    // Validate photo
    const photoError = validatePhoto();
    if (photoError) {
        showError(photoError);
        return;
    }

    // Save user info
    appState.userInfo.name = nameInput.value.trim();
    appState.userInfo.email = emailInput.value.trim();
    appState.userInfo.age = ageInput.value;
    appState.userInfo.swimLevel = swimLevelInput.value;

    // Move to loading step
    step1.style.display = 'none';
    step2.style.display = 'block';

    // Simulate analysis
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Analyze face
    const results = await analyzeFace(appState.currentPhoto);
    appState.analysisResults = results;

    // Display results
    displayName.textContent = appState.userInfo.name;
    displayLevel.textContent = appState.userInfo.swimLevel;
    faceShapeResult.textContent = results.faceShape;
    faceWidthResult.textContent = results.faceWidth;
    fitLevelResult.textContent = results.fitLevel;

    // Generate recommendations
    generateRecommendations();

    // Show recommendations step
    step2.style.display = 'none';
    step3.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `<strong>⚠️ Please fix the following:</strong>${message.includes('\n') ? '<div style="margin-top: 8px;">' + message.replace(/\n/g, '<br>') + '</div>' : message}`;
    step1.insertBefore(errorDiv, step1.firstChild);
}

// ==========================================
// RECOMMENDATIONS LOGIC
// ==========================================

function generateRecommendations() {
    const results = appState.analysisResults;
    
    // Score each goggle based on compatibility
    const scoredGoggles = appState.allGoggles.map(goggle => {
        let score = 50; // Base score

        // Check face shape compatibility
        if (goggle.bestFor.includes(results.faceShape)) {
            score += 25;
        }

        // Check face width compatibility
        if (goggle.bestFor.includes(results.faceWidth)) {
            score += 15;
        }

        // Check fit level preference based on analysis
        if (goggle.fit === results.fitLevel) {
            score += 10;
        }

        return {
            ...goggle,
            compatibilityScore: score
        };
    });

    // Sort by compatibility score (highest first)
    appState.filteredGoggles = scoredGoggles.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
    
    // Display goggles
    displayGoggles(appState.filteredGoggles);
}

// Display Goggles
function displayGoggles(goggles) {
    goggleRecommendations.innerHTML = '';

    if (goggles.length === 0) {
        goggleRecommendations.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #757575;">No goggles found matching your filters.</p>';
        return;
    }

    goggles.forEach(goggle => {
        const card = createGoggleCard(goggle);
        goggleRecommendations.appendChild(card);
    });
}

// Create Goggle Card
function createGoggleCard(goggle) {
    const card = document.createElement('div');
    card.className = 'goggle-card';
    
    const compatibilityPercentage = Math.round((goggle.compatibilityScore / 100) * 100);
    
    card.innerHTML = `
        <div class="goggle-header">
            <div class="goggle-name">${goggle.name}</div>
            <div class="goggle-price">$${goggle.price}</div>
        </div>
        <div class="goggle-body">
            <p class="goggle-description">${goggle.description}</p>
            <div class="goggle-fit">${goggle.fit} Fit</div>
            <div class="goggle-compatibility">
                <label>Compatibility:</label>
                <span class="compatibility-score">${compatibilityPercentage}%</span>
            </div>
            <div class="goggle-features">
                <strong>Features:</strong><br>
                ${goggle.features.map(f => `• ${f}`).join('<br>')}
            </div>
            <button class="goggle-cta" onclick="alert('Redirecting to ${goggle.name} product page...')">
                View & Purchase
            </button>
        </div>
    `;
    
    return card;
}

// ==========================================
// FILTER HANDLERS
// ==========================================

fitFilter.addEventListener('change', () => {
    applyFilters();
});

priceFilter.addEventListener('change', () => {
    applyFilters();
});

function applyFilters() {
    let filtered = appState.filteredGoggles;

    // Filter by fit
    const selectedFit = fitFilter.value;
    if (selectedFit) {
        filtered = filtered.filter(goggle => goggle.fit === selectedFit);
    }

    // Filter by price
    const selectedPrice = priceFilter.value;
    if (selectedPrice === 'budget') {
        filtered = filtered.filter(goggle => goggle.price < 40);
    } else if (selectedPrice === 'mid') {
        filtered = filtered.filter(goggle => goggle.price >= 40 && goggle.price <= 60);
    } else if (selectedPrice === 'premium') {
        filtered = filtered.filter(goggle => goggle.price > 60);
    }

    displayGoggles(filtered);
}

// ==========================================
// START OVER
// ==========================================

startOverBtn.addEventListener('click', () => {
    // Reset state
    appState.userInfo = {
        name: '',
        email: '',
        age: '',
        swimLevel: ''
    };
    appState.currentPhoto = null;
    appState.analysisResults = null;

    // Reset form
    nameInput.value = '';
    emailInput.value = '';
    ageInput.value = '';
    swimLevelInput.value = '';

    // Reset photo
    previewContainer.style.display = 'none';
    uploadArea.style.display = 'block';
    fileInput.value = '';

    // Reset filters
    fitFilter.value = '';
    priceFilter.value = '';

    // Reset steps
    step3.style.display = 'none';
    step1.style.display = 'block';

    // Remove error messages
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
});
