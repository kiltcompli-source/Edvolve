/* ==========================================
   AI TUTOR CHAT CONTROLLER (tutor.js)
   ========================================== */

const aiResponses = {
  default: "I'm here to help, Alex! What specific part of this lesson can I make clearer for you? I can explain mathematically, with code, or via real-world analogies.",
  example: "Here is an example in Python of calculating a single weight gradient:\n\n```python\n# Forward pass activation\noutput = weight * input_val\nloss = (output - target) ** 2\n\n# Backprop gradient (chain rule)\ndloss_doutput = 2 * (output - target)\ndoutput_dweight = input_val\ngradient = dloss_doutput * doutput_dweight\n```\nDoes this code flow make sense?",
  different: "Let's think of gradient descent like finding your way down a foggy mountain. You cannot see the destination at the bottom, but you can feel the slope of the ground beneath your feet. You take a step in the direction that slopes downward most steeply. By repeating this, you eventually reach the valley floor.",
  question: "Here is a quick check: If your weight update equation is `w = w - (learning_rate * dw)`, and your calculated gradient `dw` is -0.5, will your weight `w` increase or decrease in the next training iteration?",
  summarise: "So far in **ML Fundamentals**, you have mastered: \n1. **Python Coding** (88%)\n2. **Linear Calculus** (80%)\n\nWe are currently building foundations for **Backpropagation**, specifically around connecting the mathematical chain rule to automated network nodes updates."
};

export function initTutor() {
  // 1. Initialise Lesson Viewer Chat Panel
  setupChat(
    'lesson-tutor-input-field',
    'lesson-btn-send-tutor',
    'lesson-tutor-chat-box',
    'lesson-quick-pills'
  );

  // 2. Initialise Full Chat View Screen
  setupChat(
    'tutor-chat-input-field',
    'tutor-chat-btn-send',
    'tutor-chat-messages',
    'tutor-chat-pills'
  );

  // History lists click behavior
  const histLinks = document.querySelectorAll('.history-list li');
  histLinks.forEach(link => {
    link.addEventListener('click', () => {
      histLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      
      // Simulate loading another chat
      const chatBox = document.getElementById('tutor-chat-messages');
      if (chatBox) {
        chatBox.innerHTML = `
          <div class="tutor-msg-row ai">
            <div class="msg-avatar" style="background-color: var(--color-primary);">AI</div>
            <div class="msg-box-wrap">
              <div class="msg-box">
                "Loaded conversation regarding: <b>${link.querySelector('.title').textContent}</b>. Ask me anything to resume."
              </div>
              <span class="msg-time">Just now</span>
            </div>
          </div>
        `;
      }
    });
  });
}

function setupChat(inputId, sendBtnId, chatBoxId, pillsId) {
  const input = document.getElementById(inputId);
  const btn = document.getElementById(sendBtnId);
  const box = document.getElementById(chatBoxId);
  const pillsContainer = document.getElementById(pillsId);

  if (!input || !btn || !box) return;

  const sendMessage = (textVal) => {
    if (!textVal.trim()) return;

    // 1. Append Student Message
    appendMessage(box, 'student', textVal);
    input.value = '';

    // Scroll bottom
    box.scrollTop = box.scrollHeight;

    // 2. Append AI Typing Indicator
    const typingId = appendTypingIndicator(box);
    box.scrollTop = box.scrollHeight;

    // 3. Trigger Mock Response
    setTimeout(() => {
      // Remove typing
      const typingEl = document.getElementById(typingId);
      if (typingEl) typingEl.remove();

      // Find appropriate reply based on student query keywords
      let reply = aiResponses.default;
      const cleanText = textVal.toLowerCase();
      if (cleanText.includes('example')) {
        reply = aiResponses.example;
      } else if (cleanText.includes('differently') || cleanText.includes('analogy')) {
        reply = aiResponses.different;
      } else if (cleanText.includes('question') || cleanText.includes('practice')) {
        reply = aiResponses.question;
      } else if (cleanText.includes('summarise') || cleanText.includes('know')) {
        reply = aiResponses.summarise;
      }

      // Append AI Reply
      appendMessage(box, 'ai', reply);
      box.scrollTop = box.scrollHeight;
    }, 1200);
  };

  btn.addEventListener('click', () => sendMessage(input.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage(input.value);
  });

  // Pills trigger messages
  if (pillsContainer) {
    pillsContainer.addEventListener('click', (e) => {
      const pill = e.target.closest('.tutor-pill-btn') || e.target.closest('.chat-pill');
      if (pill) {
        sendMessage(pill.dataset.text || pill.textContent);
      }
    });
  }
}

function appendMessage(container, sender, text) {
  const msgRow = document.createElement('div');
  
  if (container.id === 'lesson-tutor-chat-box') {
    // Lesson viewer has a slightly smaller layout structure
    msgRow.className = `chat-bubble ${sender}`;
    msgRow.innerHTML = formatRichText(text);
  } else {
    // Full view
    msgRow.className = `tutor-msg-row ${sender}`;
    const avatarChar = sender === 'ai' ? 'AI' : 'AM';
    const avatarBg = sender === 'ai' ? 'var(--color-primary)' : 'var(--color-secondary)';
    const avatarColor = sender === 'ai' ? '#FFFFFF' : '#0F1117';

    msgRow.innerHTML = `
      <div class="msg-avatar" style="background-color: ${avatarBg}; color: ${avatarColor};">${avatarChar}</div>
      <div class="msg-box-wrap">
        <div class="msg-box">${formatRichText(text)}</div>
        <span class="msg-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    `;
  }

  container.appendChild(msgRow);
}

function appendTypingIndicator(container) {
  const uniqId = 'typing-' + Math.random().toString(36).substr(2, 9);
  const msgRow = document.createElement('div');

  if (container.id === 'lesson-tutor-chat-box') {
    msgRow.className = `chat-bubble ai typing`;
    msgRow.id = uniqId;
    msgRow.innerHTML = `<span class="dot-typing">●</span> <span class="dot-typing">●</span> <span class="dot-typing">●</span>`;
  } else {
    msgRow.className = `tutor-msg-row ai`;
    msgRow.id = uniqId;
    msgRow.innerHTML = `
      <div class="msg-avatar" style="background-color: var(--color-primary); color: #FFFFFF;">AI</div>
      <div class="msg-box-wrap">
        <div class="msg-box" style="display: flex; gap: 4px; padding: 10px 16px;">
          <span class="dot-typing">●</span> <span class="dot-typing">●</span> <span class="dot-typing">●</span>
        </div>
      </div>
    `;
  }

  container.appendChild(msgRow);
  return uniqId;
}

// Convert mock markdown code syntax in replies to styled DOM
function formatRichText(text) {
  // Escapes tags
  let escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Regex code blocks
  const codeBlockRegex = /```python([\s\S]*?)```/g;
  escaped = escaped.replace(codeBlockRegex, (match, code) => {
    return `
      <pre style="margin: 8px 0; padding: 12px; background-color: #0B0C10; overflow-x: auto; border-radius: var(--radius-sm); font-size: 12px; font-family: var(--font-code); color: #C9D1D9;"><code style="font-family: var(--font-code);">${code.trim()}</code></pre>
    `;
  });

  // Highlight bold markdown **
  escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');

  // Math equations $
  escaped = escaped.replace(/\$(.*?)\$/g, '<code style="font-family: var(--font-code); background-color: var(--bg-surface-2); padding: 2px 4px; border-radius: 4px;">$1</code>');

  return escaped.replace(/\n/g, '<br>');
}
