// ========================================
// State Management
// ========================================
let currentMode = 'secure'; // 'secure' or 'standard'
let currentPin = '';
const maxPinLength = 6;

// Standard keypad layout (never changes)
const standardLayout = [1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, null];

// Current randomized layout
let randomizedLayout = [];

// ========================================
// Fisher-Yates Shuffle Algorithm
// ========================================
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// ========================================
// Generate Keypad Layout
// ========================================
function generateKeypad() {
    if (currentMode === 'secure') {
        // Shuffle numbers 0-9
        const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        const shuffled = shuffleArray(numbers);
        
        // Create layout with nulls for empty spaces
        randomizedLayout = [
            shuffled[0], shuffled[1], shuffled[2],
            shuffled[3], shuffled[4], shuffled[5],
            shuffled[6], shuffled[7], shuffled[8],
            null, shuffled[9], null
        ];
    } else {
        randomizedLayout = [...standardLayout];
    }
    
    renderKeypad();
}

// ========================================
// Render Keypad to DOM
// ========================================
function renderKeypad() {
    const keypadElement = document.getElementById('keypad');
    keypadElement.innerHTML = '';
    
    randomizedLayout.forEach((number, index) => {
        const key = document.createElement('div');
        
        if (number === null) {
            key.className = 'key empty';
            key.style.visibility = 'hidden';
        } else {
            key.className = 'key';
            key.textContent = number;
            key.onclick = () => handleKeyPress(number);
            
            // Add shuffle animation in secure mode
            if (currentMode === 'secure') {
                key.classList.add('shuffle-animation');
            }
        }
        
        keypadElement.appendChild(key);
    });
}

// ========================================
// Handle Key Press
// ========================================
function handleKeyPress(number) {
    if (currentPin.length < maxPinLength) {
        currentPin += number.toString();
        updatePinDisplay();
        
        // Enable pay button when PIN is complete
        const payBtn = document.getElementById('payBtn');
        if (currentPin.length === maxPinLength) {
            payBtn.disabled = false;
        }
    }
}

// ========================================
// Update PIN Display
// ========================================
function updatePinDisplay() {
    const dots = document.querySelectorAll('.pin-dot');
    const pinLength = currentPin.length;
    
    dots.forEach((dot, index) => {
        if (index < pinLength) {
            dot.classList.add('filled');
        } else {
            dot.classList.remove('filled');
        }
    });
    
    // Update pin length indicator
    document.getElementById('pinLength').textContent = `${pinLength}/${maxPinLength} digits entered`;
}

// ========================================
// Clear PIN
// ========================================
function clearPin() {
    currentPin = '';
    updatePinDisplay();
    document.getElementById('payBtn').disabled = true;
    
    // Regenerate keypad in secure mode
    if (currentMode === 'secure') {
        generateKeypad();
    }
}

// ========================================
// Submit Payment
// ========================================
function submitPayment() {
    if (currentPin.length === maxPinLength) {
        // Simulate payment success
        const payBtn = document.getElementById('payBtn');
        payBtn.textContent = '✓ Payment Successful!';
        payBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        
        setTimeout(() => {
            clearPin();
            payBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Pay ₹1,299
            `;
            payBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            
            // Regenerate keypad for next transaction
            if (currentMode === 'secure') {
                generateKeypad();
            }
        }, 2000);
    }
}

// ========================================
// Set Mode (Secure/Standard)
// ========================================
function setMode(mode) {
    currentMode = mode;
    
    // Update button states
    document.getElementById('secureBtn').classList.toggle('active', mode === 'secure');
    document.getElementById('standardBtn').classList.toggle('active', mode === 'standard');
    
    // Update security status
    const statusElement = document.getElementById('securityStatus');
    const statusText = document.getElementById('statusText');
    const shuffleBadge = document.getElementById('shuffleBadge');
    
    if (mode === 'secure') {
        statusElement.classList.remove('vulnerable');
        statusText.textContent = 'Randomized Keypad Active';
        shuffleBadge.style.display = 'flex';
    } else {
        statusElement.classList.add('vulnerable');
        statusText.textContent = 'Standard Keypad - Vulnerable';
        shuffleBadge.style.display = 'none';
    }
    
    // Clear and regenerate keypad
    clearPin();
    generateKeypad();
}

// ========================================
// Initialize on Page Load
// ========================================
window.addEventListener('DOMContentLoaded', () => {
    // Set initial mode to secure
    setMode('secure');
    
    // Show attack demo only in standard mode
    const attackDemo = document.getElementById('attackDemo');
    attackDemo.style.display = currentMode === 'standard' ? 'block' : 'block';
});

// ========================================
// Keyboard Support (Desktop)
// ========================================
document.addEventListener('keydown', (e) => {
    // Number keys (0-9)
    if (e.key >= '0' && e.key <= '9') {
        const number = parseInt(e.key);
        if (randomizedLayout.includes(number)) {
            handleKeyPress(number);
        }
    }
    
    // Backspace to clear last digit
    if (e.key === 'Backspace') {
        if (currentPin.length > 0) {
            currentPin = currentPin.slice(0, -1);
            updatePinDisplay();
            document.getElementById('payBtn').disabled = true;
        }
    }
    
    // Enter to submit
    if (e.key === 'Enter' && currentPin.length === maxPinLength) {
        submitPayment();
    }
    
    // Escape to clear
    if (e.key === 'Escape') {
        clearPin();
    }
});
