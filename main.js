// 1. Animation settings (from MDN requirements)
const aliceTumbling = [
  { transform: 'rotate(0) scale(1)' },
  { transform: 'rotate(360deg) scale(0)' }
];

const aliceTiming = {
  duration: 2000,
  iterations: 1,
  fill: 'forwards'
};

// 2. DOM Elements
const alice1 = document.querySelector("#alice1");
const alice2 = document.querySelector("#alice2");
const alice3 = document.querySelector("#alice3");

const stepperLineFill = document.querySelector("#stepper-line-fill");
const statusBadge = document.querySelector("#status-badge");
const statusText = document.querySelector("#status-text");
const loopCounter = document.querySelector("#loop-counter");
const logsContainer = document.querySelector('#console-logs');

// 3. State Management
let anim1 = null;
let anim2 = null;
let anim3 = null;
let loopCount = 0;

// 4. Helper Functions
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function addLog(message, type = 'info') {
  if (!logsContainer) return;

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}.${String(now.getMilliseconds()).padStart(3, '0')}`;
  
  const entry = document.createElement('div');
  entry.className = 'console-entry';
  
  const timestamp = document.createElement('span');
  timestamp.className = 'console-timestamp';
  timestamp.textContent = `[${timeStr}]`;
  
  const msg = document.createElement('span');
  msg.className = `console-message ${type}`;
  msg.textContent = message;
  
  entry.appendChild(timestamp);
  entry.appendChild(msg);
  logsContainer.appendChild(entry);
  
  // Auto-scroll
  logsContainer.scrollTop = logsContainer.scrollHeight;
}

function updateStatus(state, text) {
  if (statusBadge && statusText) {
    statusBadge.className = `status-indicator ${state}`;
    statusText.textContent = text;
  }
}

function updateLoopCounter(count) {
  if (loopCounter) {
    loopCounter.textContent = `Run: #${count}`;
  }
}

function updateProgress(step, state) {
  const node = document.querySelector(`#step-${step}`);
  if (!node) return;

  if (state === 'active') {
    node.className = 'step-node active';
  } else if (state === 'completed') {
    node.className = 'step-node completed';
  } else {
    node.className = 'step-node';
  }

  // Update line progress
  let percent = 0;
  const s1 = document.querySelector('#step-1').classList.contains('completed');
  const s2 = document.querySelector('#step-2').classList.contains('completed');
  const s3 = document.querySelector('#step-3').classList.contains('completed');

  if (s3) {
    percent = 100;
  } else if (s2) {
    percent = 100;
  } else if (s1) {
    percent = 50;
  } else {
    percent = 0;
  }
  
  if (stepperLineFill) {
    stepperLineFill.style.width = `${percent}%`;
  }
}

function resetPlayground() {
  // Cancel active WAAPI animations
  if (anim1) { anim1.cancel(); anim1 = null; }
  if (anim2) { anim2.cancel(); anim2 = null; }
  if (anim3) { anim3.cancel(); anim3 = null; }

  // Restore Alice classes and layout
  [alice1, alice2, alice3].forEach(img => {
    img.className = 'alice-idle';
    img.style.transform = '';
  });

  // Reset stepper nodes
  [1, 2, 3].forEach(num => {
    const node = document.querySelector(`#step-${num}`);
    if (node) node.className = 'step-node';
  });
  if (stepperLineFill) stepperLineFill.style.width = '0%';
}

// 5. Sequential Animation Execution via Async/Await
async function runSequence() {
  resetPlayground();
  updateStatus('playing', 'Playing...');
  addLog(`Sequence Run #${loopCount} started.`, 'info');

  try {
    // Stage 1: Alice 1
    updateProgress(1, 'active');
    alice1.classList.add('alice-animating');
    addLog('Stage 1: Alice 1 starts tumbling (rotate & scale).', 'info');
    anim1 = alice1.animate(aliceTumbling, aliceTiming);
    await anim1.finished;
    
    alice1.classList.remove('alice-animating');
    alice1.classList.add('alice-completed');
    updateProgress(1, 'completed');
    addLog('Stage 1: Alice 1 animation completed.', 'success');

    // Stage 2: Alice 2
    updateProgress(2, 'active');
    alice2.classList.add('alice-animating');
    addLog('Stage 2: Alice 2 starts tumbling (rotate & scale).', 'info');
    anim2 = alice2.animate(aliceTumbling, aliceTiming);
    await anim2.finished;
    
    alice2.classList.remove('alice-animating');
    alice2.classList.add('alice-completed');
    updateProgress(2, 'completed');
    addLog('Stage 2: Alice 2 animation completed.', 'success');

    // Stage 3: Alice 3
    updateProgress(3, 'active');
    alice3.classList.add('alice-animating');
    addLog('Stage 3: Alice 3 starts tumbling (rotate & scale).', 'info');
    anim3 = alice3.animate(aliceTumbling, aliceTiming);
    await anim3.finished;
    
    alice3.classList.remove('alice-animating');
    alice3.classList.add('alice-completed');
    updateProgress(3, 'completed');
    addLog('Stage 3: Alice 3 animation completed.', 'success');

    updateStatus('completed', 'Finished Run');
    addLog(`Sequence Run #${loopCount} finished successfully.`, 'success');

  } catch (err) {
    addLog(`Error during Run #${loopCount}: ${err.message || err}`, 'warning');
    updateStatus('waiting', 'Halted / Error');
    console.error(err);
  }
}

// 6. Infinite Loop Orchestration
async function startAutoSequencing() {
  addLog('Initializing automatic sequence loop...', 'info');
  await wait(1000); // initial delay for smooth entrance
  
  while (true) {
    loopCount++;
    updateLoopCounter(loopCount);
    await runSequence();
    
    updateStatus('waiting', 'Cooldown...');
    addLog('Cooldown stage: waiting 3 seconds before next run.', 'warning');
    await wait(3000);
  }
}

// Start
window.addEventListener('DOMContentLoaded', () => {
  startAutoSequencing();
});
