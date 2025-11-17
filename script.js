// Math Millionaire Game Logic
class MathMillionaireGame {
    constructor() {
        this.currentQuestion = 0;
        this.score = 0;
        this.gameActive = false;
        this.lifelines = {
            '50-50': true,
            'phone': true,
            'audience': true
        };
        
        // Initialize sound effects
        this.soundManager = new SoundManager();
        
        // Prize ladder amounts (in ascending order)
        this.prizeLadder = [
            100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000,
            64000, 125000, 250000, 500000, 1000000
        ];
        
        // Load questions from localStorage or use defaults
        this.questions = this.loadQuestions();
        
        this.initializeGame();
    }
    
    // Load questions from localStorage or use defaults
    loadQuestions() {
        const stored = localStorage.getItem('mathMillionaireQuestions');
        if (stored) {
            return JSON.parse(stored);
        } else {
            // Return default questions if none are stored
            return [
                {
                    question: "What is 15 + 27?",
                    options: ["42", "41", "43", "40"],
                    correct: 0,
                    topic: "Arithmetic"
                },
                {
                    question: "What is 8 × 7?",
                    options: ["54", "56", "58", "60"],
                    correct: 1,
                    topic: "Arithmetic"
                },
                {
                    question: "What is 144 ÷ 12?",
                    options: ["10", "11", "12", "13"],
                    correct: 2,
                    topic: "Arithmetic"
                },
                {
                    question: "What is 5² + 3²?",
                    options: ["32", "34", "36", "38"],
                    correct: 1,
                    topic: "Algebra"
                },
                {
                    question: "What is √64?",
                    options: ["6", "7", "8", "9"],
                    correct: 2,
                    topic: "Algebra"
                },
                {
                    question: "What is 2³ × 3²?",
                    options: ["70", "72", "74", "76"],
                    correct: 1,
                    topic: "Algebra"
                },
                {
                    question: "What is 15% of 200?",
                    options: ["25", "30", "35", "40"],
                    correct: 1,
                    topic: "Percentages"
                },
                {
                    question: "What is the area of a circle with radius 7? (π ≈ 3.14)",
                    options: ["147.86", "153.86", "159.86", "165.86"],
                    correct: 1,
                    topic: "Geometry"
                },
                {
                    question: "What is 3x + 5 = 20, find x?",
                    options: ["3", "4", "5", "6"],
                    correct: 2,
                    topic: "Algebra"
                },
                {
                    question: "What is the derivative of x²?",
                    options: ["x", "2x", "x²", "2x²"],
                    correct: 1,
                    topic: "Calculus"
                },
                {
                    question: "What is ∫(2x + 3)dx?",
                    options: ["x² + 3x + C", "2x² + 3x + C", "x² + 6x + C", "2x² + 6x + C"],
                    correct: 0,
                    topic: "Calculus"
                },
                {
                    question: "What is the limit of (x² - 4)/(x - 2) as x approaches 2?",
                    options: ["2", "3", "4", "5"],
                    correct: 2,
                    topic: "Calculus"
                },
                {
                    question: "What is the determinant of [[2,3],[4,5]]?",
                    options: ["-2", "-1", "1", "2"],
                    correct: 0,
                    topic: "Linear Algebra"
                },
                {
                    question: "What is the sum of the first 10 natural numbers?",
                    options: ["50", "55", "60", "65"],
                    correct: 1,
                    topic: "Sequences"
                },
                {
                    question: "What is the probability of rolling a 6 on a fair die?",
                    options: ["1/3", "1/4", "1/5", "1/6"],
                    correct: 3,
                    topic: "Probability"
                }
            ];
        }
    }
    
    // Initialize the game
    initializeGame() {
        this.bindEvents();
        this.updatePrizeLadder();
        this.showStartScreen();
    }
    
    // Bind event listeners
    bindEvents() {
        // Start game button
        document.getElementById('start-game').addEventListener('click', () => {
            this.startGame();
        });
        
        // Next question button
        document.getElementById('next-question').addEventListener('click', () => {
            this.nextQuestion();
        });
        
        // Quit game button
        document.getElementById('quit-game').addEventListener('click', () => {
            this.quitGame();
        });
        
        // Play again button
        document.getElementById('play-again').addEventListener('click', () => {
            this.resetGame();
        });
        
        // Option selection
        document.addEventListener('click', (e) => {
            if (e.target.closest('.option') && this.gameActive) {
                const option = e.target.closest('.option');
                this.selectOption(option);
            }
        });
        
        // Lifeline buttons
        document.getElementById('fifty-fifty').addEventListener('click', () => {
            this.useLifeline('50-50');
        });
        
        document.getElementById('phone-friend').addEventListener('click', () => {
            this.useLifeline('phone');
        });
        
        document.getElementById('ask-audience').addEventListener('click', () => {
            this.useLifeline('audience');
        });
    }
    
    // Show start screen
    showStartScreen() {
        document.getElementById('start-game').style.display = 'inline-block';
        document.getElementById('next-question').style.display = 'none';
        document.getElementById('quit-game').style.display = 'none';
        this.resetLifelines();
    }
    
    // Start the game
    startGame() {
        this.gameActive = true;
        this.currentQuestion = 0;
        this.score = 0;
        this.resetLifelines();
        this.updatePrizeLadder();
        this.loadQuestion();
        
        // Play game start sound
        this.soundManager.play('gameStart');
        
        document.getElementById('start-game').style.display = 'none';
        document.getElementById('quit-game').style.display = 'inline-block';
    }
    
    // Load current question
    loadQuestion() {
        if (this.currentQuestion >= this.questions.length) {
            this.endGame(true);
            return;
        }
        
        const question = this.questions[this.currentQuestion];
        
        // Update question number
        document.getElementById('current-question').textContent = `Question ${this.currentQuestion + 1}`;
        
        // Update question text
        document.getElementById('question-text').innerHTML = this.renderMath(question.question);
        
        // Handle question image
        const imageContainer = document.getElementById('question-image-container');
        const questionImage = document.getElementById('question-image');
        
        if (question.image) {
            questionImage.src = question.image;
            imageContainer.style.display = 'block';
        } else {
            imageContainer.style.display = 'none';
        }
        
        // Update options
        const optionsContainer = document.getElementById('options-container');
        optionsContainer.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.setAttribute('data-option', String.fromCharCode(65 + index));
            optionElement.innerHTML = `
                <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                <span class="option-text">${this.renderMath(option)}</span>
            `;
            optionsContainer.appendChild(optionElement);
        });
        
        // Update prize ladder
        this.updatePrizeLadder();
    }
    
    // Select an option
    selectOption(optionElement) {
        if (!this.gameActive) return;
        
        // Remove previous selections
        document.querySelectorAll('.option').forEach(opt => {
            opt.classList.remove('selected');
        });
        
        // Mark selected option
        optionElement.classList.add('selected');
        
        // Get the selected option index
        const optionIndex = Array.from(optionElement.parentNode.children).indexOf(optionElement);
        const question = this.questions[this.currentQuestion];
        
        // Check if answer is correct
        setTimeout(() => {
            this.checkAnswer(optionIndex, question);
        }, 1000);
    }
    
    // Check if answer is correct
    checkAnswer(selectedIndex, question) {
        const options = document.querySelectorAll('.option');
        const isCorrect = selectedIndex === question.correct;
        
        // Mark correct answer
        options[question.correct].classList.add('correct');
        
        if (!isCorrect) {
            // Mark incorrect answer
            options[selectedIndex].classList.add('incorrect');
        }
        
        if (isCorrect) {
            // Play correct answer sound
            this.soundManager.play('correct');
            
            this.score = this.prizeLadder[this.currentQuestion];
            this.currentQuestion++;
            
            setTimeout(() => {
                if (this.currentQuestion < this.questions.length) {
                    this.loadQuestion();
                } else {
                    this.endGame(true);
                }
            }, 2000);
        } else {
            // Play incorrect answer sound
            this.soundManager.play('incorrect');
            
            setTimeout(() => {
                this.endGame(false);
            }, 2000);
        }
    }
    
    // Use a lifeline
    useLifeline(lifelineType) {
        if (!this.lifelines[lifelineType] || !this.gameActive) return;
        
        // Play lifeline sound
        this.soundManager.play('lifeline');
        
        this.lifelines[lifelineType] = false;
        document.getElementById(lifelineType === '50-50' ? 'fifty-fifty' : 
                           lifelineType === 'phone' ? 'phone-friend' : 'ask-audience')
            .classList.add('used');
        
        switch (lifelineType) {
            case '50-50':
                this.useFiftyFifty();
                break;
            case 'phone':
                this.usePhoneFriend();
                break;
            case 'audience':
                this.useAskAudience();
                break;
        }
    }
    
    // 50:50 lifeline - remove two wrong answers
    useFiftyFifty() {
        const question = this.questions[this.currentQuestion];
        const options = document.querySelectorAll('.option');
        const wrongOptions = [];
        
        // Find wrong options
        options.forEach((option, index) => {
            if (index !== question.correct) {
                wrongOptions.push(index);
            }
        });
        
        // Remove two random wrong options
        const toRemove = wrongOptions.sort(() => 0.5 - Math.random()).slice(0, 2);
        toRemove.forEach(index => {
            options[index].style.display = 'none';
        });
        
        this.showLifelineModal('50:50', 'Two wrong answers have been removed!');
    }
    
    // Phone a friend lifeline
    usePhoneFriend() {
        const question = this.questions[this.currentQuestion];
        const correctAnswer = question.options[question.correct];
        const friendResponse = `"I'm pretty confident the answer is ${correctAnswer}. I'd say about 85% sure!"`;
        
        this.showLifelineModal('Phone a Friend', `
            <div class="text-center">
                <i class="fas fa-phone fa-3x mb-3" style="color: #FFD700;"></i>
                <p><strong>Your friend says:</strong></p>
                <p class="fst-italic">${friendResponse}</p>
            </div>
        `);
    }
    
    // Ask the audience lifeline
    useAskAudience() {
        const question = this.questions[this.currentQuestion];
        const correctIndex = question.correct;
        
        // Generate audience poll results (favoring correct answer)
        const results = [0, 0, 0, 0];
        results[correctIndex] = Math.floor(Math.random() * 20) + 60; // 60-80% for correct answer
        
        // Distribute remaining percentage among other options
        let remaining = 100 - results[correctIndex];
        for (let i = 0; i < 4; i++) {
            if (i !== correctIndex) {
                const percentage = Math.floor(Math.random() * remaining);
                results[i] = percentage;
                remaining -= percentage;
            }
        }
        
        // Ensure total is 100%
        if (remaining > 0) {
            results[correctIndex] += remaining;
        }
        
        let audienceHTML = '<div class="text-center"><h6>Audience Poll Results:</h6>';
        question.options.forEach((option, index) => {
            audienceHTML += `
                <div class="mb-2">
                    <div class="d-flex justify-content-between">
                        <span>${String.fromCharCode(65 + index)}: ${option}</span>
                        <span>${results[index]}%</span>
                    </div>
                    <div class="progress" style="height: 10px;">
                        <div class="progress-bar bg-warning" style="width: ${results[index]}%"></div>
                    </div>
                </div>
            `;
        });
        audienceHTML += '</div>';
        
        this.showLifelineModal('Ask the Audience', audienceHTML);
    }
    
    // Show lifeline modal
    showLifelineModal(title, content) {
        document.getElementById('lifeline-title').textContent = title;
        document.getElementById('lifeline-content').innerHTML = content;
        const modal = new bootstrap.Modal(document.getElementById('lifelineModal'));
        modal.show();
    }
    
    // Update prize ladder
    updatePrizeLadder() {
        const ladderItems = document.querySelectorAll('.ladder-item');
        ladderItems.forEach((item, index) => {
            item.classList.remove('current', 'passed');
            if (index === this.currentQuestion) {
                item.classList.add('current');
            } else if (index < this.currentQuestion) {
                item.classList.add('passed');
            }
        });
    }
    
    // Next question
    nextQuestion() {
        this.loadQuestion();
        document.getElementById('next-question').style.display = 'none';
    }
    
    // End game
    endGame(won) {
        this.gameActive = false;
        
        // Play appropriate sound
        if (won) {
            this.soundManager.play('applause');
        } else {
            this.soundManager.play('gameOver');
        }
        
        const modal = new bootstrap.Modal(document.getElementById('gameOverModal'));
        const messageElement = document.getElementById('game-over-message');
        const scoreElement = document.getElementById('final-score');
        
        if (won) {
            messageElement.textContent = 'Congratulations! You are a Math Millionaire!';
            scoreElement.textContent = `Final Score: ${this.score.toLocaleString()}`;
        } else {
            messageElement.textContent = 'Game Over! Better luck next time!';
            scoreElement.textContent = `You won: ${this.score.toLocaleString()}`;
        }
        
        modal.show();
        
        document.getElementById('quit-game').style.display = 'none';
    }
    
    // Quit game
    quitGame() {
        if (confirm('Are you sure you want to quit? You will lose your current progress.')) {
            this.endGame(false);
        }
    }
    
    // Reset game
    resetGame() {
        this.currentQuestion = 0;
        this.score = 0;
        this.gameActive = false;
        this.resetLifelines();
        this.updatePrizeLadder();
        this.showStartScreen();
        
        // Reset options display
        document.querySelectorAll('.option').forEach(option => {
            option.style.display = 'block';
            option.classList.remove('selected', 'correct', 'incorrect');
        });
    }
    
    // Reset lifelines
    resetLifelines() {
        this.lifelines = {
            '50-50': true,
            'phone': true,
            'audience': true
        };
        
        document.querySelectorAll('.lifeline-btn').forEach(btn => {
            btn.classList.remove('used');
        });
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MathMillionaireGame();
});

// Sound Manager for game audio effects
class SoundManager {
    constructor() {
        this.sounds = {
            correct: new Audio('sounds/Correct.mp3'),
            incorrect: new Audio('sounds/incorrect.mp3'),
            lifeline: new Audio('sounds/lifeline.mp3'),
            applause: new Audio('sounds/applause.mp3'),
            gameStart: new Audio('sounds/gameStart.mp3'),
            gameOver: new Audio('sounds/gameOver.mp3')
        };
        
        // Set volume levels
        this.sounds.correct.volume = 0.7;
        this.sounds.incorrect.volume = 0.7;
        this.sounds.lifeline.volume = 0.6;
        this.sounds.applause.volume = 0.8;
        this.sounds.gameStart.volume = 0.6;
        this.sounds.gameOver.volume = 0.7;
    }
    
    play(soundName) {
        if (this.sounds[soundName]) {
            // Reset audio to beginning
            this.sounds[soundName].currentTime = 0;
            
            // Play the sound
            this.sounds[soundName].play().catch(e => {
                console.log('Sound not available:', soundName, e);
                // Fallback: try to play without error handling
                try {
                    this.sounds[soundName].play();
                } catch (fallbackError) {
                    console.log('Audio playback failed:', fallbackError);
                }
            });
        }
    }
    
    // Stop all sounds
    stopAll() {
        Object.values(this.sounds).forEach(sound => {
            sound.pause();
            sound.currentTime = 0;
        });
    }
    
    // Set master volume
    setVolume(volume) {
        Object.values(this.sounds).forEach(sound => {
            sound.volume = volume;
        });
    }
}

// Add renderMath method to MathMillionaireGame class
MathMillionaireGame.prototype.renderMath = function(text) {
    if (!text) return '';
    
    // Convert common math symbols to LaTeX
    let processedText = text
        // Square root
        .replace(/√(\w+)/g, '\\sqrt{$1}')
        .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
        // Powers
        .replace(/(\w+)\^(\w+)/g, '$1^{$2}')
        .replace(/(\w+)\^(\d+)/g, '$1^{$2}')
        // Fractions
        .replace(/(\d+)\/(\d+)/g, '\\frac{$1}{$2}')
        // Greek letters
        .replace(/π/g, '\\pi')
        .replace(/α/g, '\\alpha')
        .replace(/β/g, '\\beta')
        .replace(/γ/g, '\\gamma')
        .replace(/δ/g, '\\delta')
        .replace(/θ/g, '\\theta')
        .replace(/λ/g, '\\lambda')
        .replace(/μ/g, '\\mu')
        .replace(/σ/g, '\\sigma')
        .replace(/φ/g, '\\phi')
        .replace(/ω/g, '\\omega')
        // Math operators
        .replace(/±/g, '\\pm')
        .replace(/≠/g, '\\neq')
        .replace(/≤/g, '\\leq')
        .replace(/≥/g, '\\geq')
        .replace(/∞/g, '\\infty')
        .replace(/∑/g, '\\sum')
        .replace(/∫/g, '\\int')
        .replace(/∂/g, '\\partial')
        // Subscripts
        .replace(/(\w+)_(\w+)/g, '$1_{$2}')
        .replace(/(\w+)_(\d+)/g, '$1_{$2}');
    
    // Wrap in math delimiters if it contains LaTeX
    if (processedText.includes('\\')) {
        return `$${processedText}$`;
    }
    
    return text;
};
