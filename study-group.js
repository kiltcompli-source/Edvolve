/* ==========================================
   STUDY GROUP & AI GROUPING CONTROLLER (study-group.js)
   ========================================== */

export function initStudyGroup() {
  // 1. Initialise Student Group Chat
  setupStudentGroupChat();

  // 2. Initialise Instructor Grouping Review (Screen 12)
  setupInstructorGrouping();
}

function setupStudentGroupChat() {
  const container = document.getElementById('screen-groups');
  if (!container) return;

  const chatInput = container.querySelector('#group-chat-input');
  const chatSend = container.querySelector('#group-chat-send');
  const msgBox = container.querySelector('#group-messages-box');

  if (!chatInput || !chatSend || !msgBox) return;

  const sendMsg = () => {
    const text = chatInput.value.trim();
    if (!text) return;

    // Append Student Message
    appendGroupMessage(msgBox, 'AM', 'Alex Mwangi', text);
    chatInput.value = '';
    msgBox.scrollTop = msgBox.scrollHeight;

    // Simulate Aisha reply
    setTimeout(() => {
      appendGroupMessage(msgBox, 'AT', 'Aisha Tanaka', 'That makes sense, Alex! Let me double check if our learning outcomes match.');
      msgBox.scrollTop = msgBox.scrollHeight;
    }, 1500);

    // Simulate AI Facilitator intervening
    setTimeout(() => {
      const aiBlock = document.createElement('div');
      aiBlock.className = 'g-msg-row ai-facilitator';
      aiBlock.style.backgroundColor = 'rgba(45, 91, 227, 0.08)';
      aiBlock.style.borderLeft = '3px solid var(--color-primary)';
      aiBlock.style.padding = '12px';
      aiBlock.style.borderRadius = 'var(--radius-sm)';
      aiBlock.style.marginTop = '8px';

      aiBlock.innerHTML = `
        <div class="g-avatar" style="background-color: var(--color-primary);">🤖</div>
        <div class="g-body">
          <div class="name" style="color: #A5B4FC; font-weight: 600;">Edvolve AI <span class="badge badge-ai" style="font-size: 8px; padding: 1px 4px;">Facilitator</span> <span class="time">Just now</span></div>
          <p style="margin-bottom: 0; color: var(--text-secondary);">"Analyzing script additions: Alex added weight matrix updates. Aisha leads preprocessing. Excellent division of labor. I've updated the dashboard targets for Group 1."</p>
        </div>
      `;
      msgBox.appendChild(aiBlock);
      msgBox.scrollTop = msgBox.scrollHeight;
    }, 3000);
  };

  chatSend.addEventListener('click', sendMsg);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMsg();
  });
}

function appendGroupMessage(container, initials, name, text) {
  const row = document.createElement('div');
  row.className = 'g-msg-row';
  row.style.marginTop = '8px';
  row.innerHTML = `
    <div class="g-avatar">${initials}</div>
    <div class="g-body">
      <div class="name">${name} <span class="time">Just now</span></div>
      <p style="margin-bottom: 0;">${text}</p>
    </div>
  `;
  container.appendChild(row);
}

function setupInstructorGrouping() {
  const container = document.getElementById('screen-grouping');
  if (!container) return;

  const constraintsPanel = container.querySelector('#constraints-panel');
  const modifyPanel = container.querySelector('#modify-member-panel');
  const btnModifyTrigger = container.querySelector('.btn-modify-group-trigger');
  const btnCloseModify = container.querySelector('#modify-btn-close');

  // Toggle Modify member drawer panel
  btnModifyTrigger.addEventListener('click', () => {
    constraintsPanel.style.display = 'none';
    modifyPanel.style.display = 'block';
  });

  btnCloseModify.addEventListener('click', () => {
    modifyPanel.style.display = 'none';
    constraintsPanel.style.display = 'block';
  });

  // Modify Swapping Members Actions
  const swapBtns = container.querySelectorAll('.btn-swap-member');
  swapBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.swap;
      
      // Simulate swapping student "Aisha Tanaka" with "Ida N. (Data Preprocessing Lead)"
      if (targetName === 'Aisha') {
        // Find lead elements
        const leads = container.querySelectorAll('.lead-item');
        const lastLead = leads[2]; // Aisha Tanaka
        
        lastLead.innerHTML = `
          <div style="font-weight: 600; color: var(--color-primary);">Ida N. (Swapped)</div>
          <span style="color: var(--color-secondary);">Data Preprocessing & Python</span>
        `;
        
        // Update coverage score badge to 100%
        const scoreBadge = container.querySelector('.proposed-group-card .badge');
        scoreBadge.textContent = '100% Topic Coverage';
        scoreBadge.className = 'badge badge-mastery-high';
        scoreBadge.style.backgroundColor = 'rgba(16, 185, 129, 0.15)';
        scoreBadge.style.color = 'var(--color-secondary)';

        // Update explanation
        const explainText = container.querySelector('.proposed-group-card .alert-info p');
        explainText.innerHTML = `"Added <b>Ida N.</b> to secure complete Preprocessing and Python coverage. Group 1 now has 100% topic redundancy."`;

        // Update list checklist checkmarks
        const topicCheck = container.querySelector('.group-topics-checklist');
        topicCheck.innerHTML = `
          <li>✓ Python Basics — Alex & Ida teach</li>
          <li>✓ Statistics — Kevin teaches</li>
          <li>✓ Neural Networks — Alex teaches</li>
          <li>✓ Calculus — Kevin teaches</li>
          <li>✓ Preprocessing — Ida teaches</li>
        `;

        // Disable button
        btn.disabled = true;
        btn.textContent = 'Swapped';
        btn.style.color = 'var(--text-muted)';
      } else {
        alert(`Swapping ${targetName} is simulated. Click 'Swap' on Aisha Tanaka to see a live coverage optimization!`);
      }
    });
  });

  // Approve Group card
  const btnApprove = container.querySelector('.btn-approve-group-mock');
  btnApprove.addEventListener('click', () => {
    const card = container.querySelector('.proposed-group-card');
    card.style.borderColor = 'var(--color-secondary)';
    btnApprove.textContent = 'Approved ✓';
    btnApprove.className = 'btn btn-secondary';
    btnApprove.style.backgroundColor = 'var(--color-secondary)';
    btnApprove.style.color = '#0F1117';
    btnApprove.disabled = true;
  });
}
