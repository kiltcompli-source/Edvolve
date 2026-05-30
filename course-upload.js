/* ==========================================
   COURSE UPLOAD & MANAGEMENT CONTROLLER (course-upload.js)
   ========================================== */

const mockCurriculumData = [
  {
    id: 'mod-1',
    type: 'module',
    title: 'Module 1: Matrix Calculus Foundations',
    duration: 35,
    lessons: [
      { id: 'les-1-1', title: '1.1 Vector Spaces and Inner Products', duration: 15, type: 'text' },
      { id: 'les-1-2', title: '1.2 Gradients and Slopes Geometry', duration: 20, type: 'video' }
    ]
  },
  {
    id: 'mod-2',
    type: 'module',
    title: 'Module 2: Optimization Mechanics',
    duration: 30,
    lessons: [
      { id: 'les-2-1', title: '2.1 Cost Functions and Local Minima', duration: 12, type: 'quiz' },
      { id: 'les-2-2', title: '2.2 Gradient Descent Steps', duration: 18, type: 'text' }
    ]
  }
];

let selectedNodeId = null;

export function initCourseUpload() {
  const container = document.getElementById('screen-upload');
  if (!container) return;

  // Screen enter reset
  document.addEventListener('screenEnter', (e) => {
    if (e.detail.screen === 'upload') {
      resetUpload();
    }
  });

  // Drag and drop events
  const dropzone = container.querySelector('#upload-drag-zone');
  
  // Highlight border on hover
  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--color-primary)';
      dropzone.style.backgroundColor = 'rgba(45, 91, 227, 0.05)';
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.style.borderColor = 'var(--border-color)';
      dropzone.style.backgroundColor = 'var(--bg-surface)';
    }, false);
  });

  dropzone.addEventListener('drop', (e) => {
    triggerProcessing();
  });

  // Youtube input triggers
  const ytInput = container.querySelector('#upload-yt-input');
  ytInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && ytInput.value.trim()) {
      triggerProcessing();
    }
  });

  const btnBrowse = container.querySelector('#btn-browse-files');
  btnBrowse.addEventListener('click', () => {
    triggerProcessing();
  });

  // Edit Node form bindings
  const inputTitle = container.querySelector('#curriculum-node-title');
  const inputDuration = container.querySelector('#curriculum-node-duration');

  inputTitle.addEventListener('input', () => {
    if (!selectedNodeId) return;
    updateNodeData(selectedNodeId, 'title', inputTitle.value);
  });

  inputDuration.addEventListener('input', () => {
    if (!selectedNodeId) return;
    updateNodeData(selectedNodeId, 'duration', parseInt(inputDuration.value) || 0);
  });

  // Save Curriculum button
  container.querySelector('#btn-save-curriculum').addEventListener('click', () => {
    alert('Curriculum saved successfully! It is now indexed in the Student Library.');
    window.location.hash = '#library';
  });
}

function resetUpload() {
  const container = document.getElementById('screen-upload');
  container.querySelector('#upload-drag-zone').style.display = 'flex';
  container.querySelector('#upload-processing-zone').style.display = 'none';
  container.querySelector('#upload-structure-zone').style.display = 'none';
  container.querySelector('#upload-yt-input').value = '';
  selectedNodeId = null;
}

function triggerProcessing() {
  const container = document.getElementById('screen-upload');
  container.querySelector('#upload-drag-zone').style.display = 'none';
  container.querySelector('#upload-processing-zone').style.display = 'block';

  // Process indicators animations
  const steps = [
    container.querySelector('#upload-proc-1'),
    container.querySelector('#upload-proc-2'),
    container.querySelector('#upload-proc-3'),
    container.querySelector('#upload-proc-4')
  ];

  steps.forEach(s => {
    s.innerHTML = `⌛ Pending...`;
    s.style.color = 'var(--text-muted)';
  });

  // Timeline triggers
  setTimeout(() => {
    steps[0].innerHTML = `✓ <b>Text extracted:</b> Found 1,420 lines of notes.`;
    steps[0].style.color = 'var(--text-primary)';
  }, 800);

  setTimeout(() => {
    steps[1].innerHTML = `✓ <b>Topics analyzed:</b> Extracted Matrix Calculus, Gradients.`;
    steps[1].style.color = 'var(--text-primary)';
  }, 1600);

  setTimeout(() => {
    steps[2].innerHTML = `✓ <b>Syllabus generated:</b> Mapped out 2 core optimization modules.`;
    steps[2].style.color = 'var(--text-primary)';
  }, 2400);

  setTimeout(() => {
    steps[3].innerHTML = `✓ <b>Quiz vectors ready:</b> Built 10 diagnostic assessments.`;
    steps[3].style.color = 'var(--text-primary)';
  }, 3200);

  // Proposed structure load
  setTimeout(() => {
    container.querySelector('#upload-processing-zone').style.display = 'none';
    container.querySelector('#upload-structure-zone').style.display = 'block';
    renderCurriculumTree();
  }, 3800);
}

function renderCurriculumTree() {
  const host = document.getElementById('curriculum-tree-host');
  if (!host) return;

  host.innerHTML = '';

  mockCurriculumData.forEach(mod => {
    // Render module node wrapper
    const modEl = document.createElement('div');
    modEl.className = 'tree-node module';
    modEl.style.padding = '8px 12px';
    modEl.style.backgroundColor = 'var(--bg-surface-2)';
    modEl.style.borderRadius = 'var(--radius-sm)';
    modEl.style.marginBottom = '12px';
    modEl.style.cursor = 'pointer';
    modEl.style.border = '0.5px solid var(--border-color)';
    modEl.dataset.id = mod.id;

    modEl.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span style="font-weight: 600; font-size: 13px;">${mod.title}</span>
        <span style="font-size: 11px; color: var(--text-muted);">${mod.duration} min</span>
      </div>
    `;

    // Click handler to edit module
    modEl.addEventListener('click', (e) => {
      e.stopPropagation();
      selectNode(mod.id, mod.title, mod.duration);
    });

    // Render lessons inside this module
    const lessonsList = document.createElement('div');
    lessonsList.className = 'tree-lessons-list';
    lessonsList.style.paddingLeft = '16px';
    lessonsList.style.marginTop = '8px';
    lessonsList.style.display = 'flex';
    lessonsList.style.flexDirection = 'column';
    lessonsList.style.gap = '6px';

    mod.lessons.forEach(les => {
      const lesEl = document.createElement('div');
      lesEl.className = 'tree-node lesson';
      lesEl.style.padding = '6px 10px';
      lesEl.style.backgroundColor = 'var(--bg-surface)';
      lesEl.style.borderRadius = 'var(--radius-sm)';
      lesEl.style.border = '0.5px dashed var(--border-color)';
      lesEl.style.fontSize = '12px';
      lesEl.style.cursor = 'pointer';
      lesEl.style.display = 'flex';
      lesEl.style.justifyContent = 'space-between';
      lesEl.style.alignItems = 'center';
      lesEl.dataset.id = les.id;

      const typeIcon = les.type === 'video' ? '📹' : les.type === 'quiz' ? '📝' : '📄';

      lesEl.innerHTML = `
        <span style="display: flex; align-items: center; gap: 6px;">
          <span style="color: var(--text-muted); cursor: grab;">☰</span>
          <span>${typeIcon} ${les.title}</span>
        </span>
        <span style="color: var(--text-muted); font-size: 11px;">${les.duration} min</span>
      `;

      lesEl.addEventListener('click', (e) => {
        e.stopPropagation();
        selectNode(les.id, les.title, les.duration);
      });

      lessonsList.appendChild(lesEl);
    });

    modEl.appendChild(lessonsList);
    host.appendChild(modEl);
  });
}

function selectNode(id, title, duration) {
  selectedNodeId = id;
  const container = document.getElementById('screen-upload');
  
  // Highlight active node borders
  const allNodes = container.querySelectorAll('.tree-node');
  allNodes.forEach(n => {
    n.style.borderColor = 'var(--border-color)';
    if (n.dataset.id === id) {
      n.style.borderColor = 'var(--color-primary)';
    }
  });

  // Populate editor fields
  container.querySelector('#curriculum-node-title').value = title;
  container.querySelector('#curriculum-node-duration').value = duration;
}

function updateNodeData(id, field, value) {
  // Update data array
  mockCurriculumData.forEach(mod => {
    if (mod.id === id) {
      mod[field] = value;
    } else {
      mod.lessons.forEach(les => {
        if (les.id === id) {
          les[field] = value;
        }
      });
    }
  });

  // Recalculate module sums if lesson durations change
  mockCurriculumData.forEach(mod => {
    mod.duration = mod.lessons.reduce((acc, curr) => acc + curr.duration, 0);
  });

  // Render tree again without resetting selected highlights
  renderCurriculumTree();
  
  // Restore border highlights
  const activeEl = document.querySelector(`.tree-node[data-id="${id}"]`);
  if (activeEl) {
    activeEl.style.borderColor = 'var(--color-primary)';
  }
}
