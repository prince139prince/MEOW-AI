/**
 * app.js – UI orchestration, screens, sidebar, voice, chat, animations
 */
import { saveApiKey, setAiEnabled, isAiEnabled, callAiChat, getApiKey } from './api.js';

// DOM elements
const sidebar = document.getElementById('sidebar');
const profileBtn = document.getElementById('profileBtn');
const settingsBtn = document.getElementById('settingsBtn');
const mainScreen = document.getElementById('mainScreen');
const chatScreen = document.getElementById('chatScreen');
const voiceScreen = document.getElementById('voiceScreen');
const backFromChat = document.getElementById('backFromChatBtn');
const backFromVoice = document.getElementById('backFromVoiceBtn');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const suggestions = document.querySelectorAll('.suggestion-chip');
const modelSelectHeader = document.getElementById('modelSelectHeader');
const modelSelectSidebar = document.getElementById('modelSelectSidebar');
const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
const toggleAiBtn = document.getElementById('toggleAiBtn');
const apiKeyInput = document.getElementById('apiKeyInputSidebar');
const themeToggle = document.getElementById('themeToggleSidebar');
const loadingOverlay = document.getElementById('loadingOverlay');
const offlineToast = document.getElementById('offlineToast');
const voiceOrb = document.getElementById('voiceOrb');
const startVoiceBtn = document.getElementById('startVoiceBtn');
const stopVoiceBtn = document.getElementById('stopVoiceBtn');
const voiceStatus = document.getElementById('voiceStatus');
const voiceTimerEl = document.getElementById('voiceTimer');
const logoutBtn = document.getElementById('logoutBtn');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// Sync model selects
modelSelectHeader.addEventListener('change', (e) => modelSelectSidebar.value = e.target.value);
modelSelectSidebar.addEventListener('change', (e) => modelSelectHeader.value = e.target.value);

// SIDEBAR open/close
profileBtn.addEventListener('click', () => sidebar.classList.add('open'));
settingsBtn.addEventListener('click', () => sidebar.classList.add('open'));
// close on outside click (simple)
document.addEventListener('click', (e) => {
  if (!sidebar.contains(e.target) && !profileBtn.contains(e.target) && !settingsBtn.contains(e.target)) {
    sidebar.classList.remove('open');
  }
});

// Screens navigation
function showScreen(screenId) {
  [mainScreen, chatScreen, voiceScreen].forEach(s => s.classList.remove('screen--active'));
  document.getElementById(screenId).classList.add('screen--active');
  sidebar.classList.remove('open');
}
document.querySelectorAll('[data-tool="voice"]').forEach(el => el.addEventListener('click', () => showScreen('voiceScreen')));
document.querySelectorAll('[data-tool="image"], [data-tool="browsing"]').forEach(el => {
  el.addEventListener('click', () => { showScreen('chatScreen'); chatInput.placeholder = 'Describe your image...'; });
});
backFromChat.addEventListener('click', () => showScreen('mainScreen'));
backFromVoice.addEventListener('click', () => showScreen('mainScreen'));

// API Key management
saveApiKeyBtn.addEventListener('click', () => {
  const key = apiKeyInput.value.trim();
  if (key) {
    saveApiKey(key);
    updateAiToggleButton();
    alert('API key saved. AI enabled.');
  }
});
toggleAiBtn.addEventListener('click', () => {
  const enabled = !isAiEnabled();
  setAiEnabled(enabled);
  updateAiToggleButton();
});
function updateAiToggleButton() {
  toggleAiBtn.textContent = isAiEnabled() ? 'AI ON' : 'AI OFF';
}
updateAiToggleButton();
if (getApiKey()) apiKeyInput.value = getApiKey();

// Theme toggle
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
});

// Chat functionality
let chatHistory = []; // for display

function addMessage(content, sender) {
  const bubble = document.createElement('div');
  bubble.className = `message-bubble message-${sender}`;
  bubble.textContent = content;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
  const typingDiv = document.createElement('div');
  typingDiv.className = 'message-bubble message-ai typing-indicator';
  typingDiv.id = 'typingIndicator';
  typingDiv.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
  chatMessages.appendChild(typingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
function removeTypingIndicator() {
  document.getElementById('typingIndicator')?.remove();
}

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;
  addMessage(text, 'user');
  chatInput.value = '';
  
  if (!isAiEnabled()) {
    addMessage('AI is disabled. Enable in sidebar.', 'ai');
    return;
  }

  showTypingIndicator();
  loadingOverlay.classList.remove('hidden');
  
  try {
    const messages = [{ role: 'user', content: text }];
    const model = modelSelectHeader.value;
    const response = await callAiChat(messages, model);
    removeTypingIndicator();
    addMessage(response, 'ai');
  } catch (e) {
    removeTypingIndicator();
    addMessage(`Error: ${e.message}`, 'ai');
  } finally {
    loadingOverlay.classList.add('hidden');
  }
}

sendBtn.addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });
suggestions.forEach(chip => chip.addEventListener('click', () => { chatInput.value = chip.textContent; sendMessage(); }));

// Attach/dummy
document.getElementById('attachBtn').addEventListener('click', ()=> alert('Attachment (demo)'));
document.getElementById('toolBtn').addEventListener('click', ()=> alert('Tools: Image gen, voice, etc'));

// Voice screen simulation
let voiceInterval, voiceSeconds = 0;
startVoiceBtn.addEventListener('click', () => {
  voiceStatus.textContent = 'Listening';
  voiceOrb.style.animation = 'orbFloat 1.5s infinite alternate, pulseRing 1.2s infinite';
  voiceSeconds = 0;
  voiceInterval = setInterval(() => {
    voiceSeconds++;
    const m = Math.floor(voiceSeconds/60).toString().padStart(2,'0');
    const s = (voiceSeconds%60).toString().padStart(2,'0');
    voiceTimerEl.textContent = `${m}:${s}`;
  }, 1000);
});
stopVoiceBtn.addEventListener('click', () => {
  clearInterval(voiceInterval);
  voiceStatus.textContent = 'Stopped';
  voiceOrb.style.animation = 'orbFloat 3s infinite alternate';
});

// Logout
logoutBtn.addEventListener('click', ()=> { if(confirm('Logout?')) { localStorage.clear(); location.reload(); } });
clearHistoryBtn?.addEventListener('click', ()=> {
  document.querySelectorAll('.history-entry').forEach(e=> e.remove());
});

// Offline detection
window.addEventListener('online', ()=> offlineToast.classList.add('hidden'));
window.addEventListener('offline', ()=> offlineToast.classList.remove('hidden'));

// history preview load etc
console.log('MEOW AI ready · mobile-first');