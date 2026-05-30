/* ==========================================
   QUIZ ENGINE CONTROLLER (quiz-viewer.js)
   ========================================== */

const quizQuestion = {
  section: 'Backpropagation',
  number: 'Question 3',
  question: 'If nested functions represent layer nodes such that $y = f(u)$ and $u = g(x)$, which equation represents the partial weight derivative $dy/dx$ using the chain rule?',
  options: [
    { key: 'A', text: 'dy/dx = (dy/du) * (du/dx) (Correct chain handoff)' },
    { key: 'B', text: 'dy/dx = (dy/du) + (du/dx) (Sum of partial variables)' },
    { key: 'C', text: 'dy/dx = (dy/dx) / (du/dx) (Quotient of ratios)' },
    { key: 'D', text: 'dy/dx = f\'(g(x)) (Outer derivative only)' }
  ],
  correct: 'A',
  explanation: 'The chain rule dictates that the derivative of a composite function is the product of the derivative of the outer function with respect to the inner variable and the derivative of the inner function with respect to the independent input variable.'
};

let selectedKey = null;

export function initQuiz() {
  const container = document.getElementById('screen-quiz');
  if (!container) return;

  // Screen enter hook
  document.addEventListener('screenEnter', (e) => {
    if (e.detail.screen === 'quiz') {
      resetQuiz();
    }
  });

  // Hint button toggling
  const btnHint = container.querySelector('#quiz-hint-toggle');
  const hintCard = container.querySelector('#quiz-hint-card');
  btnHint.addEventListener('click', () => {
    hintCard.style.display = hintCard.style.display === 'none' ? 'block' : 'none';
  });

  // Exit Quiz
  const btnExit = container.querySelector('.btn-exit-quiz');
  const goDashboard = () => { window.location.hash = '#dashboard'; };
  btnExit.addEventListener('click', goDashboard);

  // End of quiz triggers
  const btnEndDash = container.querySelector('.btn-quiz-dashboard');
  btnEndDash.addEventListener('click', goDashboard);

  const btnEndRebuild = container.querySelector('.btn-quiz-rebuild-trigger');
  btnEndRebuild.addEventListener('click', () => {
    window.location.hash = '#trace';
  });
}

function resetQuiz() {
  const container = document.getElementById('screen-quiz');
  
  // Hide end screen, show question screen
  container.querySelector('#quiz-question-view').style.display = 'block';
  container.querySelector('#quiz-end-view').style.display = 'none';

  selectedKey = null;

  // Restore Submit Button
  const btnSubmit = container.querySelector('#btn-quiz-submit');
  btnSubmit.textContent = 'Submit Answer';
  btnSubmit.className = 'btn btn-primary';
  btnSubmit.style.backgroundColor = 'var(--color-primary)';
  btnSubmit.onclick = handleSubmit;

  // Render question text
  container.querySelector('#quiz-question-text').textContent = quizQuestion.question;

  // Clear options
  const optionsHost = container.querySelector('#quiz-options-container');
  optionsHost.innerHTML = '';

  // Load questions
  quizQuestion.options.forEach(opt => {
    const card = document.createElement('div');
    card.className = 'card quiz-option-item';
    card.style.display = 'flex';
    card.style.alignItems = 'center';
    card.style.gap = '16px';
    card.style.padding = '14px 20px';
    card.style.marginBottom = '12px';
    card.style.cursor = 'pointer';
    card.style.borderWidth = '0.5px';
    card.style.transition = 'all var(--transition-normal)';

    card.innerHTML = `
      <span class="quiz-option-letter" style="width: 28px; height: 28px; border-radius: 50%; border: 1.5px solid var(--border-color); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; flex-shrink: 0;">${opt.key}</span>
      <span style="font-size: 14px; color: var(--text-primary); text-align: left;">${opt.text}</span>
    `;

    card.addEventListener('click', () => {
      selectedKey = opt.key;
      
      // Highlight selection
      const allCards = optionsHost.querySelectorAll('.quiz-option-item');
      allCards.forEach(c => {
        c.style.borderColor = 'var(--border-color)';
        c.style.backgroundColor = 'transparent';
        c.querySelector('.quiz-option-letter').style.borderColor = 'var(--border-color)';
        c.querySelector('.quiz-option-letter').style.backgroundColor = 'transparent';
        c.querySelector('.quiz-option-letter').style.color = 'var(--text-primary)';
      });

      card.style.borderColor = 'var(--color-primary)';
      card.style.backgroundColor = 'rgba(45, 91, 227, 0.08)';
      const letterSpan = card.querySelector('.quiz-option-letter');
      letterSpan.style.borderColor = 'var(--color-primary)';
      letterSpan.style.backgroundColor = 'var(--color-primary)';
      letterSpan.style.color = '#FFFFFF';
    });

    optionsHost.appendChild(card);
  });
}

function handleSubmit() {
  if (!selectedKey) {
    alert('Please select an option first!');
    return;
  }

  const container = document.getElementById('screen-quiz');
  const optionsHost = container.querySelector('#quiz-options-container');
  const btnSubmit = container.querySelector('#btn-quiz-submit');

  const optionCards = optionsHost.querySelectorAll('.quiz-option-item');
  
  // Grade Selected Answer
  const isCorrect = selectedKey === quizQuestion.correct;

  optionCards.forEach(card => {
    // Disable clicks
    card.style.pointerEvents = 'none';

    const letter = card.querySelector('.quiz-option-letter').textContent;
    if (letter === quizQuestion.correct) {
      // Highlight correct green
      card.style.borderColor = 'var(--color-secondary)';
      card.style.backgroundColor = 'rgba(0, 200, 150, 0.08)';
      card.querySelector('.quiz-option-letter').style.borderColor = 'var(--color-secondary)';
      card.querySelector('.quiz-option-letter').style.backgroundColor = 'var(--color-secondary)';
      card.querySelector('.quiz-option-letter').style.color = '#0F1117';
    } else if (letter === selectedKey && !isCorrect) {
      // Highlight wrong chosen red/amber
      card.style.borderColor = 'var(--color-accent)';
      card.style.backgroundColor = 'rgba(245, 158, 11, 0.08)';
      card.querySelector('.quiz-option-letter').style.borderColor = 'var(--color-accent)';
      card.querySelector('.quiz-option-letter').style.backgroundColor = 'var(--color-accent)';
      card.querySelector('.quiz-option-letter').style.color = '#0F1117';
    }
  });

  // Display feedback block
  const feedbackCard = document.createElement('div');
  feedbackCard.className = `card ${isCorrect ? 'alert-success' : 'alert-warning'}`;
  feedbackCard.style.marginTop = '20px';
  feedbackCard.style.textAlign = 'left';

  if (isCorrect) {
    feedbackCard.innerHTML = `
      <div>
        <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px;">Correct! Strong work Alex.</div>
        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 0;">${quizQuestion.explanation}</p>
      </div>
    `;
    btnSubmit.textContent = 'See Quiz Breakdown';
    btnSubmit.onclick = () => {
      // Trigger transition to end score panel
      container.querySelector('#quiz-question-view').style.display = 'none';
      container.querySelector('#quiz-end-view').style.display = 'block';
    };
  } else {
    feedbackCard.innerHTML = `
      <div>
        <div style="font-weight: 600; font-size: 15px; margin-bottom: 4px; color: var(--color-accent);">Not quite — let's understand why.</div>
        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: var(--space-12);">Let me find exactly where this got unclear for you.</p>
        <button class="btn btn-secondary btn-trigger-trace-now" style="min-height: 32px; font-size: 11px; padding: 2px 10px;">Trace Comprehension Gap</button>
      </div>
    `;
    // Attach listener to trace button
    feedbackCard.querySelector('.btn-trigger-trace-now').addEventListener('click', () => {
      window.location.hash = '#trace';
    });

    btnSubmit.textContent = 'Proceed to Trace';
    btnSubmit.className = 'btn btn-secondary';
    btnSubmit.style.backgroundColor = 'var(--color-accent)';
    btnSubmit.style.color = '#0F1117';
    btnSubmit.onclick = () => {
      window.location.hash = '#trace';
    };
  }

  optionsHost.appendChild(feedbackCard);
}
