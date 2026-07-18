const EVENTS = window.KURO_SOCKET_EVENTS;
const socketOptions = {
  reconnection: true,
  reconnectionAttempts: 10,
  timeout: 10000
};
const socket = window.location.protocol === 'file:'
  ? io('http://localhost:3000', socketOptions)
  : io(socketOptions);

const $ = (id) => document.getElementById(id);

const els = {
  loginScreen: $('login-screen'),
  chatScreen: $('chat-screen'),
  usernameInput: $('username-input'),
  roomInput: $('room-input'),
  startBtn: $('start-btn'),
  leaveBtn: $('leave-btn'),
  chatMessages: $('chat-messages'),
  messageInput: $('message-input'),
  sendBtn: $('send-btn'),
  currentRoomId: $('current-room-id'),
  appRoot: $('app-root'),
  unreadBadge: $('unread-badge'),
  scrollBottomBtn: $('scroll-bottom-btn'),
  typingIndicator: $('typing-indicator'),
  searchInput: $('chat-search-input'),
  settingsBtn: $('settings-btn'),
  settingsModal: $('settings-modal'),
  closeSettingsModal: $('close-settings-modal'),
  actionSheetOverlay: $('action-sheet-overlay'),
  actionSheet: $('action-sheet'),
  sheetCopyBtn: $('sheet-copy-btn'),
  sheetEditBtn: $('sheet-edit-btn'),
  sheetDeleteBtn: $('sheet-delete-btn'),
  sheetCancelBtn: $('sheet-cancel-btn'),
  editModal: $('edit-modal'),
  editMessageInput: $('edit-message-input'),
  saveEditBtn: $('save-edit-btn'),
  closeEditModal: $('close-edit-modal'),
  attachMainBtn: $('attach-main-btn'),
  attachMenu: $('attach-menu'),
  optMedia: $('opt-media'),
  optFile: $('opt-file'),
  optFolder: $('opt-folder'),
  optGif: $('opt-gif'),
  optSticker: $('opt-sticker'),
  inputMedia: $('input-media'),
  inputFile: $('input-file'),
  inputFolder: $('input-folder'),
  inputStickerSource: $('input-sticker-source'),
  gifModal: $('gif-modal'),
  closeGifModal: $('close-gif-modal'),
  gifSearchInput: $('gif-search-input'),
  gifSearchBtn: $('gif-search-btn'),
  gifResults: $('gif-results'),
  stickerModal: $('sticker-modal'),
  closeStickerModal: $('close-sticker-modal'),
  stickerSelectBtn: $('sticker-select-btn'),
  stickerSendBtn: $('sticker-send-btn'),
  stickerCanvas: $('sticker-canvas'),
  exportChatBtn: $('export-chat-btn'),
  importChatTrigger: $('import-chat-trigger'),
  importChatInput: $('import-chat-input'),
  dropOverlay: $('drop-overlay'),
  themePresetSelect: $('theme-preset-select'),
  themeAccentInput: $('theme-accent-input'),
  themeTextInput: $('theme-text-input'),
  themeFontSelect: $('theme-font-select'),
  themeBackgroundFile: $('theme-background-file'),
  themeRadiusInput: $('theme-radius-input'),
  themeBlurInput: $('theme-blur-input'),
  themeOpacityInput: $('theme-opacity-input'),
  themeMotionInput: $('theme-motion-input'),
  themeExportBtn: $('theme-export-btn'),
  themeImportTrigger: $('theme-import-trigger'),
  themeImportInput: $('theme-import-input'),
  themeResetBtn: $('theme-reset-btn'),
  compactModeToggle: $('compact-mode-toggle')
};

const STORAGE_KEYS = {
  theme: 'kuroneko_theme_v2',
  recentGifs: 'kuroneko_recent_gifs_v2',
  favoriteGifs: 'kuroneko_favorite_gifs_v2',
  recentStickers: 'kuroneko_recent_stickers_v2',
  compactMode: 'kuroneko_compact_mode_v1'
};

const TENOR_API_KEY = 'LIVDSRZULELA';
const MAX_RENDERED_MESSAGES = 250;
const MAX_SOCKET_FILE_BYTES = 22 * 1024 * 1024;

const userColors = {};
const typingUsers = new Map();

let myUsername = '';
let currentRoomId = '';
let mySocketId = '';
let unreadCount = 0;
let activeTargetMsgId = null;
let lastRenderedDateKey = '';
let localChatHistory = [];
let typingStopTimer = null;
let isTyping = false;
let activeFileReader = null;
let longPressTimer = null;

const THEME_PRESETS = {
  dark: {
    preset: 'dark',
    accent: '#7c5cff',
    text: '#e6edf7',
    font: "'Inter', 'Segoe UI', system-ui, sans-serif",
    background: '',
    bgMain: '#070911',
    bgContainer: '#0f1320',
    bgPanel: 'rgba(18, 23, 38, 0.92)',
    bgChat: '#0b0f1a',
    msgIn: 'rgba(255, 255, 255, 0.075)',
    msgOut: 'linear-gradient(135deg, #7c5cff, #5f46f0)',
    radius: 18,
    blur: 14,
    opacity: 92,
    motion: 70
  },
  light: {
    preset: 'light',
    accent: '#4f46e5',
    text: '#172033',
    font: "'Inter', 'Segoe UI', system-ui, sans-serif",
    background: '',
    bgMain: '#e8ecf5',
    bgContainer: '#f7f8fc',
    bgPanel: 'rgba(255, 255, 255, 0.92)',
    bgChat: '#edf1f8',
    msgIn: 'rgba(255, 255, 255, 0.92)',
    msgOut: 'linear-gradient(135deg, #4f46e5, #2563eb)',
    radius: 18,
    blur: 12,
    opacity: 94,
    motion: 70
  },
  amoled: {
    preset: 'amoled',
    accent: '#00e5a8',
    text: '#f5fff9',
    font: "'Inter', 'Segoe UI', system-ui, sans-serif",
    background: '',
    bgMain: '#000000',
    bgContainer: '#000000',
    bgPanel: 'rgba(8, 8, 8, 0.94)',
    bgChat: '#000000',
    msgIn: 'rgba(255, 255, 255, 0.075)',
    msgOut: 'linear-gradient(135deg, #00b887, #006b58)',
    radius: 18,
    blur: 8,
    opacity: 96,
    motion: 58
  },
  discord: {
    preset: 'discord',
    accent: '#5865f2',
    text: '#dbdee1',
    font: "'Inter', 'Segoe UI', system-ui, sans-serif",
    background: '',
    bgMain: '#1e1f22',
    bgContainer: '#313338',
    bgPanel: 'rgba(43, 45, 49, 0.94)',
    bgChat: '#313338',
    msgIn: 'rgba(255, 255, 255, 0.045)',
    msgOut: 'linear-gradient(135deg, #5865f2, #4752c4)',
    radius: 12,
    blur: 8,
    opacity: 94,
    motion: 60
  },
  midnight: {
    preset: 'midnight',
    accent: '#38bdf8',
    text: '#dbeafe',
    font: "'Inter', 'Segoe UI', system-ui, sans-serif",
    background: '',
    bgMain: '#020617',
    bgContainer: '#07111f',
    bgPanel: 'rgba(8, 18, 33, 0.9)',
    bgChat: '#030712',
    msgIn: 'rgba(56, 189, 248, 0.09)',
    msgOut: 'linear-gradient(135deg, #38bdf8, #2563eb)',
    radius: 20,
    blur: 18,
    opacity: 90,
    motion: 72
  },
  cyber: {
    preset: 'cyber',
    accent: '#ff2bd6',
    text: '#cdfcf4',
    font: "'Courier New', monospace",
    background: '',
    bgMain: '#05000d',
    bgContainer: '#0c0418',
    bgPanel: 'rgba(18, 7, 34, 0.9)',
    bgChat: '#07020f',
    msgIn: 'rgba(0, 255, 204, 0.08)',
    msgOut: 'linear-gradient(135deg, #ff2bd6, #00f5ff)',
    radius: 14,
    blur: 20,
    opacity: 90,
    motion: 85
  },
  custom: {
    preset: 'custom',
    accent: '#ff7a18',
    text: '#fff8ef',
    font: "'Inter', 'Segoe UI', system-ui, sans-serif",
    background: '',
    bgMain: '#14100c',
    bgContainer: '#1c1711',
    bgPanel: 'rgba(34, 27, 19, 0.9)',
    bgChat: '#110d09',
    msgIn: 'rgba(255, 255, 255, 0.07)',
    msgOut: 'linear-gradient(135deg, #ff7a18, #af2dff)',
    radius: 18,
    blur: 12,
    opacity: 92,
    motion: 70
  }
};

const storageAdapter = {
  get(key, fallback = null) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (_error) {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

const ThemeManager = {
  current: { ...THEME_PRESETS.dark },
  init() {
    const saved = storageAdapter.get(STORAGE_KEYS.theme);
    this.current = this.normalize(saved || THEME_PRESETS.dark);
    this.apply(this.current);
    this.syncControls();
    document.body.classList.toggle('compact-mode', storageAdapter.get(STORAGE_KEYS.compactMode, false));
    els.compactModeToggle.checked = document.body.classList.contains('compact-mode');
  },
  normalize(theme) {
    return { ...THEME_PRESETS.dark, ...theme, preset: theme?.preset || 'dark' };
  },
  update(partial) {
    this.current = this.normalize({ ...this.current, ...partial, preset: partial.preset || this.current.preset });
    this.apply(this.current);
    storageAdapter.set(STORAGE_KEYS.theme, this.current);
    this.syncControls();
  },
  apply(theme) {
    const root = document.documentElement;
    root.style.colorScheme = theme.preset === 'light' ? 'light' : 'dark';
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--accent-hover', brightenColor(theme.accent, 18));
    root.style.setProperty('--text-main', theme.text);
    root.style.setProperty('--text-light', theme.preset === 'light' ? '#0f172a' : '#ffffff');
    root.style.setProperty('--font-family', theme.font);
    root.style.setProperty('--bg-main', theme.bgMain);
    root.style.setProperty('--bg-container', theme.bgContainer);
    root.style.setProperty('--bg-panel', theme.bgPanel);
    root.style.setProperty('--bg-chat', theme.bgChat);
    root.style.setProperty('--msg-in', theme.msgIn);
    root.style.setProperty('--msg-out', theme.msgOut);
    root.style.setProperty('--bubble-radius', `${theme.radius}px`);
    root.style.setProperty('--blur-strength', `${theme.blur}px`);
    root.style.setProperty('--panel-opacity', `${theme.opacity / 100}`);
    root.style.setProperty('--motion-scale', `${theme.motion / 70}`);
    root.style.setProperty('--chat-background-image', theme.background ? `url("${theme.background}")` : 'none');
  },
  syncControls() {
    els.themePresetSelect.value = this.current.preset;
    els.themeAccentInput.value = this.current.accent;
    els.themeTextInput.value = this.current.text;
    els.themeFontSelect.value = this.current.font;
    els.themeRadiusInput.value = this.current.radius;
    els.themeBlurInput.value = this.current.blur;
    els.themeOpacityInput.value = this.current.opacity;
    els.themeMotionInput.value = this.current.motion;
  },
  export() {
    downloadJson(`KuroNeko-Tema-${this.current.preset}.json`, this.current);
  },
  import(file) {
    readJsonFile(file, (theme) => {
      this.update({ ...this.normalize(theme), preset: theme.preset || 'custom' });
      appendSystemMessage('Tema içe aktarıldı.');
    }, 'Tema JSON dosyası okunamadı.');
  },
  reset() {
    this.update({ ...THEME_PRESETS.dark });
  }
};

function brightenColor(hex, percent) {
  const clean = hex.replace('#', '');
  const value = Number.parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  const amount = Math.round(2.55 * percent);
  const r = Math.min(255, (value >> 16) + amount);
  const g = Math.min(255, ((value >> 8) & 0xff) + amount);
  const b = Math.min(255, (value & 0xff) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function normalizeRoomId(roomId) {
  return String(roomId || '').trim().toUpperCase();
}

function createMessageId() {
  return `msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

function getUserColor(username) {
  if (!userColors[username]) {
    const colors = ['#ff7675', '#74b9ff', '#55efc4', '#fdcb6e', '#a29bfe', '#e84393'];
    userColors[username] = colors[Math.floor(Math.random() * colors.length)];
  }
  return userColors[username];
}

function isNearBottom() {
  const threshold = 96;
  return els.chatMessages.scrollHeight - els.chatMessages.scrollTop - els.chatMessages.clientHeight < threshold;
}

function scrollToBottom(force = false) {
  if (force || isNearBottom()) {
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
    unreadCount = 0;
    updateUnreadBadge();
  }
}

function updateUnreadBadge() {
  if (unreadCount > 0) {
    els.unreadBadge.textContent = `${unreadCount} yeni`;
    els.unreadBadge.classList.remove('hidden');
    els.scrollBottomBtn.classList.remove('hidden');
    return;
  }
  els.unreadBadge.classList.add('hidden');
  els.scrollBottomBtn.classList.add('hidden');
}

function appendSystemMessage(text) {
  if (!els.chatMessages) {
    return;
  }
  const wasNearBottom = isNearBottom();
  const msgDiv = document.createElement('div');
  msgDiv.className = 'system-msg';
  msgDiv.textContent = text;
  els.chatMessages.appendChild(msgDiv);
  trimRenderedMessages();
  if (wasNearBottom) {
    scrollToBottom(true);
  }
}

function emitWithAck(eventName, payload, onSuccess) {
  socket.timeout(7000).emit(eventName, payload, (error, response) => {
    if (error) {
      appendSystemMessage('Sunucudan yanıt alınamadı. Bağlantını kontrol et.');
      return;
    }
    if (!response?.ok) {
      appendSystemMessage(response?.error || 'İşlem tamamlanamadı.');
      return;
    }
    onSuccess?.(response);
  });
}

function isMyMessage(data) {
  return data.senderId === mySocketId || (!data.senderId && data.sender === myUsername);
}

function formatTime(isoDate) {
  return new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }).format(new Date(isoDate || Date.now()));
}

function formatDateLabel(dateKey) {
  const today = new Date();
  const messageDate = new Date(`${dateKey}T00:00:00`);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (dateKey === today.toISOString().slice(0, 10)) return 'Bugün';
  if (dateKey === yesterday.toISOString().slice(0, 10)) return 'Dün';
  return new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' }).format(messageDate);
}

function ensureDateSeparator(isoDate) {
  const dateKey = new Date(isoDate || Date.now()).toISOString().slice(0, 10);
  if (dateKey === lastRenderedDateKey) {
    return null;
  }
  lastRenderedDateKey = dateKey;
  const separator = document.createElement('div');
  separator.className = 'date-separator';
  separator.textContent = formatDateLabel(dateKey);
  return separator;
}

function trimRenderedMessages() {
  while (els.chatMessages.children.length > MAX_RENDERED_MESSAGES) {
    els.chatMessages.firstElementChild?.remove();
  }
}

function openMessageMenu(msgId) {
  activeTargetMsgId = msgId;
  const element = document.getElementById(msgId);
  const canMutate = element?.dataset.direction === 'outgoing' && element?.dataset.type === 'text';
  els.sheetEditBtn.classList.toggle('hidden', !canMutate);
  els.sheetDeleteBtn.classList.toggle('hidden', !canMutate);
  els.actionSheetOverlay.classList.remove('hidden');
  els.actionSheet.classList.remove('hidden');
  els.actionSheet.classList.add('active');
}

function hideActionSheet() {
  els.actionSheetOverlay.classList.add('hidden');
  els.actionSheet.classList.remove('active');
  els.actionSheet.classList.add('hidden');
}

function getActiveMessageText() {
  const targetMsgEl = document.getElementById(activeTargetMsgId);
  return targetMsgEl?.querySelector('.msg-content')?.textContent || '';
}

async function copyActiveMessage() {
  const text = getActiveMessageText();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    appendSystemMessage('Mesaj kopyalandı.');
  } catch (_error) {
    appendSystemMessage('Mesaj kopyalanamadı.');
  }
  hideActionSheet();
}

function clearModals() {
  hideActionSheet();
  els.editModal.classList.remove('active');
  els.gifModal.classList.remove('active');
  els.stickerModal.classList.remove('active');
  els.settingsModal.classList.remove('active');
}

function setupSettings() {
  els.settingsBtn.addEventListener('click', () => els.settingsModal.classList.add('active'));
  els.closeSettingsModal.addEventListener('click', () => els.settingsModal.classList.remove('active'));
  document.querySelectorAll('.settings-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.settings-tab').forEach((item) => item.classList.remove('active'));
      document.querySelectorAll('.settings-panel').forEach((panel) => panel.classList.remove('active'));
      tab.classList.add('active');
      document.querySelector(`[data-settings-panel="${tab.dataset.settingsTab}"]`)?.classList.add('active');
    });
  });

  els.themePresetSelect.addEventListener('change', () => ThemeManager.update({ ...THEME_PRESETS[els.themePresetSelect.value] }));
  els.themeAccentInput.addEventListener('input', () => ThemeManager.update({ accent: els.themeAccentInput.value, preset: 'custom' }));
  els.themeTextInput.addEventListener('input', () => ThemeManager.update({ text: els.themeTextInput.value, preset: 'custom' }));
  els.themeFontSelect.addEventListener('change', () => ThemeManager.update({ font: els.themeFontSelect.value, preset: 'custom' }));
  els.themeRadiusInput.addEventListener('input', () => ThemeManager.update({ radius: Number(els.themeRadiusInput.value), preset: 'custom' }));
  els.themeBlurInput.addEventListener('input', () => ThemeManager.update({ blur: Number(els.themeBlurInput.value), preset: 'custom' }));
  els.themeOpacityInput.addEventListener('input', () => ThemeManager.update({ opacity: Number(els.themeOpacityInput.value), preset: 'custom' }));
  els.themeMotionInput.addEventListener('input', () => ThemeManager.update({ motion: Number(els.themeMotionInput.value), preset: 'custom' }));
  els.themeBackgroundFile.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (readerEvent) => ThemeManager.update({ background: readerEvent.target.result, preset: 'custom' });
    reader.readAsDataURL(file);
  });
  els.themeExportBtn.addEventListener('click', () => ThemeManager.export());
  els.themeImportTrigger.addEventListener('click', () => els.themeImportInput.click());
  els.themeImportInput.addEventListener('change', (event) => {
    if (event.target.files[0]) ThemeManager.import(event.target.files[0]);
    event.target.value = '';
  });
  els.themeResetBtn.addEventListener('click', () => ThemeManager.reset());
  els.compactModeToggle.addEventListener('change', () => {
    document.body.classList.toggle('compact-mode', els.compactModeToggle.checked);
    storageAdapter.set(STORAGE_KEYS.compactMode, els.compactModeToggle.checked);
  });
}

window.changeTheme = function changeTheme(themeName) {
  const preset = themeName === 'default' ? 'dark' : themeName;
  ThemeManager.update({ ...(THEME_PRESETS[preset] || THEME_PRESETS.dark) });
};

function joinRoomProcess() {
  const username = els.usernameInput.value.trim();
  const roomId = normalizeRoomId(els.roomInput.value);
  if (!username || !roomId) {
    appendSystemMessage('Kullanıcı adı ve oda kodu gerekli.');
    return;
  }

  els.startBtn.disabled = true;
  emitWithAck(EVENTS.ROOM_JOIN, { username, roomId }, (response) => {
    myUsername = response.username;
    currentRoomId = response.roomId;
    mySocketId = response.socketId;
    els.currentRoomId.textContent = currentRoomId;
    els.chatMessages.innerHTML = '';
    localChatHistory = [];
    lastRenderedDateKey = '';
    unreadCount = 0;
    updateUnreadBadge();
    els.loginScreen.classList.add('hidden');
    els.chatScreen.classList.remove('hidden');
    appendSystemMessage(`${currentRoomId} odasına katıldın. Odadaki kişi sayısı: ${response.participantCount}`);
    els.messageInput.focus();
  });

  setTimeout(() => {
    els.startBtn.disabled = false;
  }, 800);
}

function leaveRoom() {
  emitWithAck(EVENTS.ROOM_LEAVE, {}, () => {
    stopTyping(true);
    currentRoomId = '';
    els.currentRoomId.textContent = '...';
    els.chatScreen.classList.add('hidden');
    els.loginScreen.classList.remove('hidden');
  });
}

function sendTextMessage() {
  const text = els.messageInput.value.trim();
  if (!text || !currentRoomId) return;

  emitWithAck(EVENTS.MESSAGE_SEND, {
    msgId: createMessageId(),
    message: text,
    type: 'text'
  });

  els.messageInput.value = '';
  autoResizeMessageInput();
  stopTyping(true);
  els.messageInput.focus();
}

function autoResizeMessageInput() {
  els.messageInput.style.height = 'auto';
  els.messageInput.style.height = `${Math.min(132, els.messageInput.scrollHeight)}px`;
}

function startTyping() {
  if (!currentRoomId) return;
  if (!isTyping) {
    isTyping = true;
    socket.emit(EVENTS.TYPING_START);
  }
  clearTimeout(typingStopTimer);
  typingStopTimer = setTimeout(() => stopTyping(), 1200);
}

function stopTyping(force = false) {
  clearTimeout(typingStopTimer);
  if (isTyping || force) {
    isTyping = false;
    socket.emit(EVENTS.TYPING_STOP);
  }
}

function updateTypingIndicator() {
  const names = [...typingUsers.keys()];
  if (names.length === 0) {
    els.typingIndicator.classList.add('hidden');
    els.typingIndicator.textContent = '';
    return;
  }
  els.typingIndicator.textContent = `${names.slice(0, 2).join(', ')} yazıyor...`;
  els.typingIndicator.classList.remove('hidden');
}

function inferFileType(file, forcedType = null) {
  if (forcedType) return forcedType;
  const type = file.type || '';
  const name = file.name.toLowerCase();
  if (type.includes('audio') || name.match(/\.(mp3|wav|ogg|m4a)$/)) return 'audio';
  if (type.includes('image') || name.endsWith('.gif') || name.endsWith('.webp')) return 'image';
  if (type.includes('video') || name.match(/\.(mp4|webm|mov)$/)) return 'video';
  return 'file';
}

function createTransferStatus(file) {
  const wrapper = document.createElement('div');
  wrapper.className = 'system-msg transfer-status';
  const progress = document.createElement('progress');
  progress.max = 100;
  progress.value = 0;
  const cancel = document.createElement('button');
  cancel.textContent = 'İptal';
  cancel.className = 'ghost-button';
  cancel.addEventListener('click', () => {
    activeFileReader?.abort();
    wrapper.remove();
  });
  wrapper.append(`Yükleniyor: ${file.name} (${formatBytes(file.size)}) `, progress, cancel);
  els.chatMessages.appendChild(wrapper);
  scrollToBottom(true);
  return {
    set(value) {
      progress.value = value;
    },
    complete() {
      wrapper.remove();
    }
  };
}

function sendFileToServer(file, forcedType = null) {
  if (!file || !currentRoomId) return;
  if (file.size > MAX_SOCKET_FILE_BYTES) {
    appendSystemMessage(`${file.name} çok büyük. Büyük dosyalar için ayrı upload servisi önerilir.`);
    return;
  }

  const status = createTransferStatus(file);
  const reader = new FileReader();
  activeFileReader = reader;
  reader.onprogress = (event) => {
    if (event.lengthComputable) {
      status.set(Math.round((event.loaded / event.total) * 100));
    }
  };
  reader.onerror = () => appendSystemMessage(`${file.name} okunamadı.`);
  reader.onabort = () => appendSystemMessage(`${file.name} iptal edildi.`);
  reader.onload = (event) => {
    status.complete();
    emitWithAck(EVENTS.MESSAGE_SEND, {
      msgId: createMessageId(),
      message: event.target.result,
      type: inferFileType(file, forcedType),
      fileName: file.name
    });
  };
  reader.onloadend = () => {
    activeFileReader = null;
  };
  reader.readAsDataURL(file);
}

async function processFolderAndSend(files) {
  if (!files || files.length === 0 || !currentRoomId) return;

  const zip = new JSZip();
  const folderName = files[0].webkitRelativePath?.split('/')[0] || 'archive';
  let totalSize = 0;
  const visibleFiles = [...files].filter((file) => !file.name.startsWith('.'));
  const pseudoFile = { name: `${folderName}.zip`, size: visibleFiles.reduce((sum, file) => sum + file.size, 0) };
  const status = createTransferStatus(pseudoFile);

  for (let index = 0; index < visibleFiles.length; index += 1) {
    const file = visibleFiles[index];
    totalSize += file.size;
    if (totalSize > MAX_SOCKET_FILE_BYTES) {
      status.complete();
      appendSystemMessage('Klasör çok büyük. Üretimde klasörleri doğrudan storage servisine yüklemek gerekir.');
      return;
    }
    const fileData = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target.result.split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    zip.file(file.webkitRelativePath || file.name, fileData, { base64: true });
    status.set(Math.round(((index + 1) / visibleFiles.length) * 80));
  }

  const base64Content = await zip.generateAsync({ type: 'base64' }, (metadata) => status.set(80 + Math.round(metadata.percent * 0.2)));
  status.complete();
  emitWithAck(EVENTS.MESSAGE_SEND, {
    msgId: createMessageId(),
    message: `data:application/zip;base64,${base64Content}`,
    type: 'folder',
    fileName: `${folderName}.zip`
  });
}

function getList(key) {
  return storageAdapter.get(key, []);
}

function saveUniqueList(key, value, limit = 12) {
  const next = getList(key).filter((item) => item !== value);
  next.unshift(value);
  storageAdapter.set(key, next.slice(0, limit));
}

async function loadTrendingGifs() {
  renderGifsAndHistory([]);
  try {
    const response = await fetch(`https://g.tenor.com/v1/trending?key=${TENOR_API_KEY}&limit=16`);
    const json = await response.json();
    renderGifsAndHistory(json.results);
  } catch (_error) {
    appendSystemMessage('GIF listesi alınamadı.');
  }
}

async function searchGifs() {
  const query = els.gifSearchInput.value.trim();
  if (!query) return;
  try {
    const response = await fetch(`https://g.tenor.com/v1/search?q=${encodeURIComponent(query)}&key=${TENOR_API_KEY}&limit=16`);
    const json = await response.json();
    renderGifsAndHistory(json.results);
  } catch (_error) {
    appendSystemMessage('GIF araması başarısız oldu.');
  }
}

function renderGifsAndHistory(results) {
  const fragment = document.createDocumentFragment();
  els.gifResults.innerHTML = '';

  [...getList(STORAGE_KEYS.favoriteGifs), ...getList(STORAGE_KEYS.recentGifs)].forEach((url) => {
    fragment.appendChild(createGifImage(url, url, 'Son kullanılan / favori GIF'));
  });

  (results || []).forEach((item) => {
    const gifUrl = item.media?.[0]?.gif?.url;
    const previewUrl = item.media?.[0]?.tinygif?.url || gifUrl;
    if (gifUrl) fragment.appendChild(createGifImage(previewUrl, gifUrl, 'GIF önizleme'));
  });

  els.gifResults.appendChild(fragment);
}

function createGifImage(src, sendUrl, alt) {
  const img = document.createElement('img');
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  img.addEventListener('click', () => sendSticker(sendUrl, 'gif'));
  img.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    saveUniqueList(STORAGE_KEYS.favoriteGifs, sendUrl);
    appendSystemMessage('GIF favorilere eklendi.');
  });
  return img;
}

function sendSticker(url, source = 'sticker') {
  if (!url || !currentRoomId) return;
  saveUniqueList(source === 'gif' ? STORAGE_KEYS.recentGifs : STORAGE_KEYS.recentStickers, url);
  emitWithAck(EVENTS.MESSAGE_SEND, {
    msgId: createMessageId(),
    message: url,
    type: 'sticker'
  });
  els.gifModal.classList.remove('active');
}

function appendMessage(data, direction, options = {}) {
  if (!options.skipHistory) {
    localChatHistory.push({ data, direction });
  }

  const wasNearBottom = isNearBottom();
  const fragment = document.createDocumentFragment();
  const separator = ensureDateSeparator(data.createdAt);
  if (separator) fragment.appendChild(separator);

  const msgWrapper = document.createElement('div');
  msgWrapper.classList.add('message-wrapper', direction);
  msgWrapper.id = data.msgId;
  msgWrapper.dataset.direction = direction;
  msgWrapper.dataset.type = data.type;
  msgWrapper.dataset.search = `${data.sender || ''} ${data.message || ''} ${data.fileName || ''}`.toLowerCase();

  const msgDiv = document.createElement('div');
  msgDiv.classList.add('message', direction);

  if (direction === 'incoming') {
    const senderSpan = document.createElement('span');
    senderSpan.className = 'sender-name';
    senderSpan.textContent = data.sender;
    senderSpan.style.color = getUserColor(data.sender);
    msgDiv.appendChild(senderSpan);
  }

  appendMessageContent(msgDiv, data);
  appendMeta(msgDiv, data);
  msgWrapper.appendChild(msgDiv);

  const menuTrigger = document.createElement('button');
  menuTrigger.className = 'instagram-menu-trigger';
  menuTrigger.type = 'button';
  menuTrigger.textContent = '⋮';
  menuTrigger.setAttribute('aria-label', 'Mesaj seçenekleri');
  menuTrigger.addEventListener('click', (event) => {
    event.stopPropagation();
    openMessageMenu(data.msgId);
  });
  msgWrapper.appendChild(menuTrigger);

  msgWrapper.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    openMessageMenu(data.msgId);
  });
  msgWrapper.addEventListener('touchstart', () => {
    longPressTimer = setTimeout(() => openMessageMenu(data.msgId), 520);
  }, { passive: true });
  msgWrapper.addEventListener('touchend', () => clearTimeout(longPressTimer), { passive: true });
  msgWrapper.addEventListener('touchmove', () => clearTimeout(longPressTimer), { passive: true });

  fragment.appendChild(msgWrapper);
  els.chatMessages.appendChild(fragment);
  trimRenderedMessages();
  applySearchFilter();

  if (wasNearBottom || direction === 'outgoing') {
    scrollToBottom(true);
  } else {
    unreadCount += 1;
    updateUnreadBadge();
  }
}

function appendMessageContent(container, data) {
  if (data.type === 'text') {
    const contentSpan = document.createElement('span');
    contentSpan.className = 'msg-content';
    contentSpan.textContent = data.message;
    container.appendChild(contentSpan);
    return;
  }

  if (data.type === 'image') {
    const img = document.createElement('img');
    img.src = data.message;
    img.alt = data.fileName || 'Gönderilen görsel';
    img.loading = 'lazy';
    img.className = 'message-media';
    img.onload = () => scrollToBottom();
    container.appendChild(img);
    return;
  }

  if (data.type === 'sticker') {
    const img = document.createElement('img');
    img.src = data.message;
    img.alt = 'Çıkartma';
    img.loading = 'lazy';
    img.className = 'message-sticker';
    img.onload = () => scrollToBottom();
    container.appendChild(img);
    return;
  }

  if (data.type === 'video') {
    const video = document.createElement('video');
    video.src = data.message;
    video.controls = true;
    video.preload = 'metadata';
    video.className = 'message-media';
    container.appendChild(video);
    return;
  }

  if (data.type === 'audio') {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'kuro-audio-card';
    const infoDiv = document.createElement('div');
    infoDiv.textContent = `🎵 ${data.fileName || 'Ses'}`;
    const audio = document.createElement('audio');
    audio.src = data.message;
    audio.controls = true;
    audio.preload = 'metadata';
    cardDiv.append(infoDiv, audio);
    container.appendChild(cardDiv);
    return;
  }

  const link = document.createElement('a');
  link.href = data.message;
  link.download = data.fileName || 'dosya';
  link.className = 'download-link file-card';
  const icon = data.type === 'folder' ? '📦' : getFileIcon(data.fileName);
  link.innerHTML = `<span>${icon}</span><span>${escapeHtml(data.fileName || 'Dosya')}<small>${getFileKindLabel(data.fileName, data.type)}</small></span>`;
  container.appendChild(link);
}

function appendMeta(container, data) {
  const meta = document.createElement('span');
  meta.className = 'message-meta';
  meta.innerHTML = `<time datetime="${data.createdAt || new Date().toISOString()}">${formatTime(data.createdAt)}</time>`;
  container.appendChild(meta);
}

function markMessageEdited(element, newMessage) {
  const contentSpan = element.querySelector('.msg-content');
  if (contentSpan) {
    contentSpan.textContent = newMessage;
  }
  element.dataset.search = `${element.dataset.search || ''} ${newMessage}`.toLowerCase();
  let tag = element.querySelector('.edited-tag');
  if (!tag) {
    tag = document.createElement('span');
    tag.className = 'edited-tag';
    tag.textContent = 'düzenlendi';
    element.querySelector('.message-meta')?.appendChild(tag);
  }
}

function applySearchFilter() {
  const query = els.searchInput.value.trim().toLowerCase();
  const wrappers = els.chatMessages.querySelectorAll('.message-wrapper');
  wrappers.forEach((wrapper) => {
    wrapper.classList.toggle('filtered-out', Boolean(query) && !wrapper.dataset.search.includes(query));
  });
}

function downloadJson(fileName, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function readJsonFile(file, onSuccess, errorMessage) {
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      onSuccess(JSON.parse(event.target.result));
    } catch (_error) {
      appendSystemMessage(errorMessage);
    }
  };
  reader.onerror = () => appendSystemMessage(errorMessage);
  reader.readAsText(file);
}

function formatBytes(bytes = 0) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / (1024 ** index)).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function getFileIcon(fileName = '') {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return '📕';
  if (lower.endsWith('.txt')) return '📝';
  if (lower.endsWith('.zip')) return '📦';
  return '📄';
}

function getFileKindLabel(fileName = '', type = 'file') {
  if (type === 'folder') return 'ZIP klasör arşivi';
  const ext = fileName.includes('.') ? fileName.split('.').pop().toUpperCase() : 'Dosya';
  return ext;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);
}

function setupEvents() {
  els.startBtn.addEventListener('click', joinRoomProcess);
  els.roomInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') joinRoomProcess();
  });
  els.leaveBtn.addEventListener('click', leaveRoom);

  els.sendBtn.addEventListener('click', sendTextMessage);
  els.messageInput.addEventListener('input', () => {
    autoResizeMessageInput();
    startTyping();
  });
  els.messageInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendTextMessage();
    }
  });
  els.messageInput.addEventListener('blur', () => {
    setTimeout(() => document.body.classList.remove('typing-mode'), 150);
    stopTyping();
  });
  els.messageInput.addEventListener('focus', () => {
    if (window.innerWidth <= 1024) document.body.classList.add('typing-mode');
  });

  els.attachMainBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    els.attachMenu.classList.toggle('hidden');
  });
  document.addEventListener('click', () => {
    els.attachMenu.classList.add('hidden');
  });

  els.sheetCancelBtn.addEventListener('click', hideActionSheet);
  els.actionSheetOverlay.addEventListener('click', hideActionSheet);
  els.sheetCopyBtn.addEventListener('click', copyActiveMessage);
  els.sheetEditBtn.addEventListener('click', () => {
    const text = getActiveMessageText();
    if (!text) return hideActionSheet();
    els.editMessageInput.value = text;
    hideActionSheet();
    els.editModal.classList.add('active');
    els.editMessageInput.focus();
  });
  els.saveEditBtn.addEventListener('click', () => {
    const newText = els.editMessageInput.value.trim();
    if (newText && activeTargetMsgId) {
      emitWithAck(EVENTS.MESSAGE_EDIT, { msgId: activeTargetMsgId, newMessage: newText });
    }
    els.editModal.classList.remove('active');
  });
  els.closeEditModal.addEventListener('click', () => els.editModal.classList.remove('active'));
  els.sheetDeleteBtn.addEventListener('click', () => {
    if (activeTargetMsgId) emitWithAck(EVENTS.MESSAGE_DELETE, { msgId: activeTargetMsgId });
    hideActionSheet();
  });

  els.optMedia.addEventListener('click', () => els.inputMedia.click());
  els.optFile.addEventListener('click', () => els.inputFile.click());
  els.optFolder.addEventListener('click', () => els.inputFolder.click());
  els.inputMedia.addEventListener('change', (event) => {
    sendFileToServer(event.target.files[0]);
    event.target.value = '';
  });
  els.inputFile.addEventListener('change', (event) => {
    sendFileToServer(event.target.files[0], 'file');
    event.target.value = '';
  });
  els.inputFolder.addEventListener('change', (event) => {
    processFolderAndSend(event.target.files);
    event.target.value = '';
  });

  els.optGif.addEventListener('click', () => {
    els.gifModal.classList.add('active');
    loadTrendingGifs();
  });
  els.closeGifModal.addEventListener('click', () => els.gifModal.classList.remove('active'));
  els.gifSearchBtn.addEventListener('click', searchGifs);
  els.gifSearchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') searchGifs();
  });

  els.optSticker.addEventListener('click', () => els.stickerModal.classList.add('active'));
  els.closeStickerModal.addEventListener('click', () => {
    els.stickerModal.classList.remove('active');
    els.stickerSendBtn.classList.add('hidden');
    els.stickerCanvas.style.display = 'none';
  });
  els.stickerSelectBtn.addEventListener('click', () => els.inputStickerSource.click());
  els.inputStickerSource.addEventListener('change', handleStickerSource);
  els.stickerSendBtn.addEventListener('click', () => {
    sendSticker(els.stickerCanvas.toDataURL('image/png'));
    els.stickerModal.classList.remove('active');
    els.stickerSendBtn.classList.add('hidden');
    els.stickerCanvas.style.display = 'none';
    els.inputStickerSource.value = '';
  });

  els.exportChatBtn.addEventListener('click', () => {
    if (localChatHistory.length > 0) downloadJson(`KuroNeko-${currentRoomId}-Yedek.json`, localChatHistory);
  });
  els.importChatTrigger.addEventListener('click', () => els.importChatInput.click());
  els.importChatInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    readJsonFile(file, (importedData) => {
      if (!Array.isArray(importedData)) return;
      els.chatMessages.innerHTML = '';
      localChatHistory = [];
      lastRenderedDateKey = '';
      importedData.forEach((item) => appendMessage(item.data, item.direction, { skipHistory: true }));
      localChatHistory = importedData;
      applySearchFilter();
    }, 'Sohbet yedeği okunamadı.');
    event.target.value = '';
  });

  els.searchInput.addEventListener('input', applySearchFilter);
  els.chatMessages.addEventListener('scroll', () => {
    if (isNearBottom()) {
      unreadCount = 0;
      updateUnreadBadge();
    } else {
      els.scrollBottomBtn.classList.remove('hidden');
    }
  });
  els.scrollBottomBtn.addEventListener('click', () => scrollToBottom(true));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') clearModals();
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      els.searchInput.focus();
    }
  });

  setupDragAndDrop();
  setupSettings();
}

function handleStickerSource(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (loadEvent) => {
    const img = new Image();
    img.onload = () => {
      const ctx = els.stickerCanvas.getContext('2d');
      els.stickerCanvas.width = 300;
      els.stickerCanvas.height = 300;
      ctx.clearRect(0, 0, 300, 300);
      let srcX = 0;
      let srcY = 0;
      let srcW = img.width;
      let srcH = img.height;
      if (img.width > img.height) {
        srcX = (img.width - img.height) / 2;
        srcW = img.height;
      } else {
        srcY = (img.height - img.width) / 2;
        srcH = img.width;
      }
      ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, 300, 300);
      els.stickerCanvas.style.display = 'block';
      els.stickerSendBtn.classList.remove('hidden');
    };
    img.src = loadEvent.target.result;
  };
  reader.readAsDataURL(file);
}

function setupDragAndDrop() {
  ['dragenter', 'dragover'].forEach((eventName) => {
    document.addEventListener(eventName, (event) => {
      event.preventDefault();
      if (currentRoomId) els.dropOverlay.classList.remove('hidden');
    });
  });
  ['dragleave', 'drop'].forEach((eventName) => {
    document.addEventListener(eventName, (event) => {
      event.preventDefault();
      if (eventName === 'drop') {
        [...event.dataTransfer.files].forEach((file) => sendFileToServer(file));
      }
      els.dropOverlay.classList.add('hidden');
    });
  });
}

socket.on('connect', () => {
  mySocketId = socket.id;
});

socket.on('disconnect', () => {
  appendSystemMessage('Sunucu bağlantısı koptu. Yeniden bağlanmayı deniyorum...');
});

socket.on('connect_error', () => {
  if (currentRoomId) appendSystemMessage('Sunucuya bağlanılamıyor.');
});

socket.on(EVENTS.MESSAGE_RECEIVE, (data) => {
  if (data.roomId !== currentRoomId) return;
  appendMessage(data, isMyMessage(data) ? 'outgoing' : 'incoming');
});

socket.on(EVENTS.ROOM_SYSTEM, (data) => {
  if (data.roomId !== currentRoomId) return;
  const countSuffix = Number.isInteger(data.participantCount) ? ` (${data.participantCount} kişi)` : '';
  appendSystemMessage(`${data.message}${countSuffix}`);
});

socket.on(EVENTS.MESSAGE_DELETED, (data) => {
  if (data.roomId !== currentRoomId) return;
  const element = document.getElementById(data.msgId);
  if (!element) return;
  const text = data.senderId === mySocketId ? '🚫 Bu mesajı sildin.' : '🚫 Bu mesaj silindi.';
  element.innerHTML = `<span style="color:var(--text-muted); font-style:italic;">${text}</span>`;
});

socket.on(EVENTS.MESSAGE_EDITED, (data) => {
  if (data.roomId !== currentRoomId) return;
  const element = document.getElementById(data.msgId);
  if (element) markMessageEdited(element, data.newMessage);
});

socket.on(EVENTS.TYPING_UPDATE, (data) => {
  if (data.roomId !== currentRoomId || data.senderId === mySocketId) return;
  if (data.isTyping) {
    typingUsers.set(data.username, Date.now());
  } else {
    typingUsers.delete(data.username);
  }
  updateTypingIndicator();
  setTimeout(() => {
    [...typingUsers.entries()].forEach(([username, timestamp]) => {
      if (Date.now() - timestamp > 2500) typingUsers.delete(username);
    });
    updateTypingIndicator();
  }, 2600);
});

ThemeManager.init();
setupEvents();
