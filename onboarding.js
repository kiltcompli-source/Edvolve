/* ==========================================
   STUDENT ONBOARDING CONTROLLER (onboarding.js)
   ========================================== */

import { state } from './app.js';

// Onboarding local state
const obState = {
  step: 1,
  role: '',
  name: 'Alex Mwangi',
  email: '',
  answers: [],
  currentQuestionIndex: 0
};

// Diagnostic questions
const diagnosticQuestions = [
  {
    topic: 'Optimization',
    question: 'What is gradient descent?',
    options: [
      { key: 'A', text: 'An algorithm to search for the global maximum coordinates' },
      { key: 'B', text: 'An optimization algorithm that takes iterative steps in the direction of steepest descent to find local minima' },
      { key: 'C', text: 'A plotting utility to display cost functions on 3D surfaces' },
      { key: 'D', text: 'A compression protocol to minimize network transfer packet sizes' }
    ],
    correct: 'B',
    hint: 'Think about walking down a foggy hill. You take steps in the direction that goes down steepest.'
  },
  {
    topic: 'Programming Foundations',
    question: 'Which of the following data structures has constant O(1) time complexity for search updates on average?',
    options: [
      { key: 'A', text: 'Linked List' },
      { key: 'B', text: 'Binary Tree' },
      { key: 'C', text: 'Hash Map / Dictionary' },
      { key: 'D', text: 'Array List' }
    ],
    correct: 'C',
    hint: 'Think of looking up a word in a indexed index table instead of reading page by page.'
  },
  {
    topic: 'Mathematics',
    question: 'In calculus, what does the first derivative of a function represent?',
    options: [
      { key: 'A', text: 'The area under the curve' },
      { key: 'B', text: 'The instantaneous rate of change or tangent slope at a point' },
      { key: 'C', text: 'The inflection curvature inflection bounds' },
      { key: 'D', text: 'The global coordinate intersection scale' }
    ],
    correct: 'B',
    hint: 'A car speedometer represents the derivative of position with respect to time.'
  },
  {
    topic: 'Deep Learning',
    question: 'What does backpropagation accomplish in a neural network?',
    options: [
      { key: 'A', text: 'Pushes input features to hidden nodes' },
      { key: 'B', text: 'Calculates the gradient of the loss function with respect to weights using the chain rule' },
      { key: 'C', text: 'Prunes inactive model layers' },
      { key: 'D', text: 'Visualizes output activation matrices' }
    ],
    correct: 'B',
    hint: 'It moves errors backward through layers to calculate adjustments for weights.'
  },
  {
    topic: 'Data Preprocessing',
    question: 'Which technique is commonly used to prevent overfitting by penalizing large weight coefficients?',
    options: [
      { key: 'A', text: 'Feature Scaling' },
      { key: 'B', text: 'L1 / L2 Regularization' },
      { key: 'C', text: 'One-hot Encoding' },
      { key: 'D', text: 'Min-max Normalization' }
    ],
    correct: 'B',
    hint: 'It adds a cost proportional to weight magnitudes (Lasso/Ridge).'
  }
];

export function initOnboarding() {
  const container = document.getElementById('screen-onboarding');
  if (!container) return;

  // Listen to screen entry to reset states
  document.addEventListener('screenEnter', (e) => {
    if (e.detail.screen === 'onboarding') {
      goToStep(1);
      obState.answers = [];
      obState.currentQuestionIndex = 0;
    }
  });

  // Step 1: Role selection
  const roleCards = container.querySelectorAll('.ob-role-card');
  roleCards.forEach(card => {
    card.addEventListener('click', () => {
      obState.role = card.dataset.role;
      // Visual feedback highlight
      roleCards.forEach(c => c.style.borderColor = 'var(--border-color)');
      card.style.borderColor = 'var(--color-primary)';
      
      // Delay slightly for visual effect then step forward
      setTimeout(() => {
        goToStep(2);
      }, 300);
    });
  });

  // Step 2: Form submit
  const registerForm = container.querySelector('#ob-register-form');
  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    obState.name = container.querySelector('#ob-name').value || 'Alex Mwangi';
    obState.email = container.querySelector('#ob-email').value || '';
    
    // Update global state
    state.user.name = obState.name;

    goToStep(3);
  });

  // Step 3: Diagnostic intro
  const btnStartQuiz = container.querySelector('.btn-ob-start-quiz');
  btnStartQuiz.addEventListener('click', () => {
    obState.currentQuestionIndex = 0;
    obState.answers = [];
    goToStep(4);
    loadQuestion(0);
  });

  const btnSkipQuiz = container.querySelector('.btn-ob-skip-quiz');
  btnSkipQuiz.addEventListener('click', () => {
    // Generate empty responses mock and move to processing
    obState.answers = ['A', 'A', 'A', 'A', 'A']; // All incorrect mock
    goToStep(5);
    runAIAnalysis();
  });

  // Hint Toggle
  const btnHintToggle = container.querySelector('#ob-hint-toggle');
  const hintCard = container.querySelector('#ob-hint-card');
  btnHintToggle.addEventListener('click', () => {
    if (hintCard.style.display === 'none') {
      hintCard.style.display = 'block';
    } else {
      hintCard.style.display = 'none';
    }
  });

  // Step 6: Finish Button
  const btnFinish = container.querySelector('.btn-ob-finish');
  btnFinish.addEventListener('click', () => {
    window.location.hash = '#dashboard';
  });
}

function goToStep(stepNum) {
  obState.step = stepNum;

  // Toggle active panels
  const panels = document.querySelectorAll('.ob-panel');
  panels.forEach(p => p.classList.remove('active'));

  const activePanel = document.getElementById(`ob-step-${stepNum}`);
  if (activePanel) activePanel.classList.add('active');

  // Update dots indicator
  const dots = document.querySelectorAll('.ob-footer-dots .ob-dot');
  dots.forEach((dot, idx) => {
    if (idx + 1 === stepNum) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}

function loadQuestion(index) {
  const container = document.getElementById('screen-onboarding');
  const question = diagnosticQuestions[index];

  // Reset hint view
  container.querySelector('#ob-hint-card').style.display = 'none';
  container.querySelector('#ob-hint-card').innerHTML = `💡 <b>Hint:</b> ${question.hint}`;

  // Update question counts
  container.querySelector('#ob-quiz-progress-text').textContent = `Question ${index + 1} of ${diagnosticQuestions.length}`;
  const barPercent = ((index + 1) / diagnosticQuestions.length) * 100;
  container.querySelector('#ob-quiz-progress-bar').style.width = `${barPercent}%`;

  // Render question text
  container.querySelector('#ob-question-text').textContent = question.question;

  // Render options list
  const optionsHost = container.querySelector('#ob-answer-options-container');
  optionsHost.innerHTML = '';

  question.options.forEach(opt => {
    const card = document.createElement('div');
    card.className = 'card card-hover ob-option-card';
    card.style.display = 'flex';
    card.style.alignItems = 'center';
    card.style.gap = '16px';
    card.style.padding = '14px 20px';
    card.style.marginBottom = '12px';
    card.style.cursor = 'pointer';
    card.style.minHeight = '44px';

    card.innerHTML = `
      <span class="ob-option-circle" style="width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid var(--border-color); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex-shrink: 0;">${opt.key}</span>
      <span style="font-size: 14px; line-height: 1.4; color: var(--text-primary);">${opt.text}</span>
    `;

    card.addEventListener('click', () => {
      // Highlight selected
      const allCards = optionsHost.querySelectorAll('.ob-option-card');
      allCards.forEach(c => {
        c.style.borderColor = 'var(--border-color)';
        c.querySelector('.ob-option-circle').style.borderColor = 'var(--border-color)';
        c.querySelector('.ob-option-circle').style.backgroundColor = 'transparent';
        c.querySelector('.ob-option-circle').style.color = 'var(--text-primary)';
      });

      card.style.borderColor = 'var(--color-primary)';
      const circle = card.querySelector('.ob-option-circle');
      circle.style.borderColor = 'var(--color-primary)';
      circle.style.backgroundColor = 'var(--color-primary)';
      circle.style.color = '#FFFFFF';

      // Save answer
      obState.answers[index] = opt.key;

      // Small delay then proceed to next question or processing
      setTimeout(() => {
        const nextIdx = index + 1;
        if (nextIdx < diagnosticQuestions.length) {
          obState.currentQuestionIndex = nextIdx;
          loadQuestion(nextIdx);
        } else {
          goToStep(5);
          runAIAnalysis();
        }
      }, 500);
    });

    optionsHost.appendChild(card);
  });
}

function runAIAnalysis() {
  const container = document.getElementById('screen-onboarding');
  
  // Reset processing indicators
  const step1 = container.querySelector('#proc-step-1');
  const step2 = container.querySelector('#proc-step-2');
  const step3 = container.querySelector('#proc-step-3');

  step1.innerHTML = '<span class="icon">⌛</span> Analysing your answers...';
  step1.style.color = 'var(--text-secondary)';
  step2.innerHTML = '<span class="icon">⌛</span> Mapping your strengths...';
  step2.style.color = 'var(--text-muted)';
  step3.innerHTML = '<span class="icon">⌛</span> Identifying your opportunities...';
  step3.style.color = 'var(--text-muted)';

  // Stage 1 complete
  setTimeout(() => {
    step1.innerHTML = '<span class="icon" style="color: var(--color-secondary);">✓</span> Analysing answers complete.';
    step1.style.color = 'var(--text-primary)';
    step2.style.color = 'var(--text-secondary)';
  }, 1000);

  // Stage 2 complete
  setTimeout(() => {
    step2.innerHTML = '<span class="icon" style="color: var(--color-secondary);">✓</span> Strengths mapped: Python, statistics are strong.';
    step2.style.color = 'var(--text-primary)';
    step3.style.color = 'var(--text-secondary)';
  }, 2000);

  // Stage 3 complete
  setTimeout(() => {
    step3.innerHTML = '<span class="icon" style="color: var(--color-secondary);">✓</span> Opportunities identified: Backpropagation calculus connection.';
    step3.style.color = 'var(--text-primary)';
  }, 3000);

  // Profile Ready
  setTimeout(() => {
    buildProfileReadyScreen();
    goToStep(6);
  }, 3800);
}

function buildProfileReadyScreen() {
  const container = document.getElementById('screen-onboarding');

  // Fill in Name
  container.querySelector('#ob-profile-name').textContent = obState.name;

  // Grade Quiz answers to identify strong / weak areas
  // Q0: Optimization, Q1: Programming, Q2: Math, Q3: Deep learning, Q4: Preprocessing
  const scores = diagnosticQuestions.map((q, idx) => {
    return obState.answers[idx] === q.correct;
  });

  const strongList = container.querySelector('#ob-profile-strong-list');
  const weakList = container.querySelector('#ob-profile-weak-list');
  strongList.innerHTML = '';
  weakList.innerHTML = '';

  const topicsMap = [
    { name: 'Optimization Basics', correct: scores[0] },
    { name: 'Python Engineering', correct: scores[1] },
    { name: 'Calculus Derivatives', correct: scores[2] },
    { name: 'Backpropagation Logic', correct: scores[3] },
    { name: 'Data Normalization', correct: scores[4] }
  ];

  let strongCount = 0;
  let weakCount = 0;

  topicsMap.forEach(topic => {
    const li = document.createElement('li');
    li.style.display = 'flex';
    li.style.alignItems = 'center';
    li.style.gap = '8px';
    li.style.marginBottom = '8px';
    li.style.fontSize = '13px';
    li.style.color = 'var(--text-secondary)';

    if (topic.correct) {
      strongCount++;
      li.innerHTML = `
        <span style="color: var(--color-secondary); font-weight: bold;">✓</span>
        <span>${topic.name}</span>
      `;
      strongList.appendChild(li);
    } else {
      weakCount++;
      li.innerHTML = `
        <span style="color: var(--color-accent); font-weight: bold;">↑</span>
        <span>Opportunity: ${topic.name}</span>
      `;
      weakList.appendChild(li);
    }
  });

  // Edge cases checks (e.g. if all answers were skipped/incorrect)
  if (strongCount === 0) {
    strongList.innerHTML = '<li style="font-size: 13px; color: var(--text-muted);">None detected yet</li>';
  }
  if (weakCount === 0) {
    weakList.innerHTML = '<li style="font-size: 13px; color: var(--text-muted);">None detected! Ready to start</li>';
  }
}
