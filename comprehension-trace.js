/* ==========================================
   COMPREHENSION TRACE CONTROLLER (comprehension-trace.js)
   ========================================== */

export function initTrace() {
  const container = document.getElementById('screen-trace');
  if (!container) return;

  // Screen enter hook
  document.addEventListener('screenEnter', (e) => {
    if (e.detail.screen === 'trace') {
      resetTrace();
    }
  });

  // Diagnostic Choice Buttons
  const choiceBtns = container.querySelectorAll('.btn-trace-choice');
  choiceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.choice;
      
      // Update Node States visually
      const nodes = container.querySelectorAll('.chain-node');
      
      if (choice === 'yes') {
        // Gap is in Backpropagation itself
        nodes[2].className = 'chain-node active-mastered'; // Chain rule remains green
      } else {
        // Gap is in Chain Rule or Calculus
        nodes[2].className = 'chain-node active-breakdown'; // Chain rule becomes amber breakdown
        nodes[3].className = 'chain-node locked'; // Backpropagation goes grey/locked
      }

      // Transition to Rebuild phase
      triggerRebuildPhase(choice);
    });
  });

  // Explain it back submit button
  const btnExplain = container.getElementById('trace-btn-submit-explanation');
  btnExplain.addEventListener('click', () => {
    const text = container.getElementById('trace-student-explain-field').value;
    if (!text.trim()) {
      alert('Please write a brief explanation first!');
      return;
    }

    // Disable text area and submit
    container.getElementById('trace-student-explain-field').disabled = true;
    btnExplain.style.display = 'none';

    // Show AI Evaluation box with slight processing delay
    const evalBox = container.getElementById('trace-ai-evaluation-box');
    evalBox.style.display = 'block';
    
    // Auto-scroll to show evaluation
    setTimeout(() => {
      container.querySelector('.trace-view-layout').scrollTop = container.querySelector('.trace-view-layout').scrollHeight;
    }, 100);
  });

  // Finish button redirect
  const btnFinish = container.getElementById('trace-btn-finish');
  btnFinish.addEventListener('click', () => {
    window.location.hash = '#dashboard';
  });

  // Trigger from Progress Page Opportunity Card
  const progressRebuildBtn = document.getElementById('prog-btn-start-rebuild');
  if (progressRebuildBtn) {
    progressRebuildBtn.addEventListener('click', () => {
      window.location.hash = '#trace';
    });
  }
}

function resetTrace() {
  const container = document.getElementById('screen-trace');

  // Reset titles
  container.querySelector('#trace-main-title').innerHTML = "Let's find exactly where things got unclear, Alex.";
  container.querySelector('#trace-sub-title').textContent = "This is not a test. The more honest you are, the better I can help.";

  // Reset nodes classes
  const nodes = container.querySelectorAll('.chain-node');
  nodes[0].className = 'chain-node active-mastered';
  nodes[1].className = 'chain-node active-mastered';
  nodes[2].className = 'chain-node active-mastered';
  nodes[3].className = 'chain-node active-breakdown';
  nodes[4].className = 'chain-node locked';

  // Toggle boxes
  container.getElementById('trace-diagnostic-area').style.display = 'block';
  container.getElementById('trace-rebuild-area').style.display = 'none';

  // Reset Rebuild forms
  container.getElementById('trace-student-explain-field').disabled = false;
  container.getElementById('trace-student-explain-field').value = '';
  container.getElementById('trace-btn-submit-explanation').style.display = 'inline-block';
  container.getElementById('trace-ai-evaluation-box').style.display = 'none';
}

function triggerRebuildPhase(studentChoice) {
  const container = document.getElementById('screen-trace');

  // Transition UI titles
  container.querySelector('#trace-main-title').textContent = "Found it.";
  container.querySelector('#trace-sub-title').textContent = "We identified the exact bridge connection that needs support.";

  // Hide question, show rebuild card
  container.getElementById('trace-diagnostic-area').style.display = 'none';
  container.getElementById('trace-rebuild-area').style.display = 'block';

  // Customise rebuild text based on selection
  const explainBox = container.querySelector('.rebuild-explanation-text');
  if (studentChoice === 'yes') {
    explainBox.innerHTML = `
      <b>Rebuild Matrix Bridge:</b> You understand the chain rule formula itself, but applying it composite-style through successive network nodes to calculate weight updates is where the gap is. 
      <br><br>
      Mathematically, backpropagation is just applying the chain rule node-by-node, going backward:
      <div style="font-family: var(--font-code); color: var(--text-primary); text-align: center; margin: 12px 0;">dLoss/dWeight = (dLoss/dActivation) * (dActivation/dNetInput) * (dNetInput/dWeight)</div>
    `;
  } else {
    explainBox.innerHTML = `
      <b>Rebuild Calculus Bridge:</b> The chain rule means taking the derivative of nested function $f(g(x))$. We multiply the derivative of the outer wrapper $f'(g(x))$ by the derivative of the inner contents $g'(x)$.
      <br><br>
      For example, if output $y = (2x + 1)^2$, the derivative $dy/dx$ is:
      <div style="font-family: var(--font-code); color: var(--text-primary); text-align: center; margin: 12px 0;">2 * (2x + 1) * (2) = 8x + 4</div>
    `;
  }
}
