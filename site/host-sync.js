/**
 * Two-window sync: audience (authoritative) <-> presenter via BroadcastChannel
 * with localStorage ping fallback for commands and progress refresh.
 */
(function (global) {
  const CHANNEL_ID = 'autex-trivia-sync';
  const LS_CMD_KEY = 'autex-trivia-sync-cmd';
  const LS_SNAP_KEY = 'autex-trivia-sync-snapshot';

  let role = null;
  let channel = null;
  let onSnapshot = null;
  let onCommand = null;
  let onPresenterHello = null;

  function post(data) {
    const payload = { v: 1, t: Date.now(), ...data };
    try {
      channel?.postMessage(payload);
    } catch {
      /* ignore */
    }
    if (data.kind === 'command') {
      try {
        localStorage.setItem(LS_CMD_KEY, JSON.stringify(payload));
      } catch {
        /* ignore */
      }
    }
    if (data.kind === 'snapshot') {
      try {
        localStorage.setItem(LS_SNAP_KEY, JSON.stringify(payload));
      } catch {
        /* ignore */
      }
    }
  }

  function parseStorage(raw) {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function dispatch(msg) {
    if (!msg || msg.v !== 1) return;
    if (msg.kind === 'snapshot' && role === 'presenter' && onSnapshot) {
      onSnapshot(msg.snapshot);
    }
    if (msg.kind === 'command' && role === 'audience' && onCommand) {
      onCommand(msg);
    }
    if (msg.kind === 'presenter-hello' && role === 'audience' && onPresenterHello) {
      onPresenterHello();
    }
  }

  function init(nextRole, handlers) {
    role = nextRole;
    onSnapshot = handlers.onSnapshot || null;
    onCommand = handlers.onCommand || null;
    onPresenterHello = handlers.onPresenterHello || null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(CHANNEL_ID);
      channel.onmessage = (ev) => dispatch(ev.data);
    }
    global.addEventListener('storage', (e) => {
      if (e.key === LS_CMD_KEY && role === 'audience') {
        dispatch(parseStorage(e.newValue));
      }
      if (e.key === LS_SNAP_KEY && role === 'presenter') {
        const msg = parseStorage(e.newValue);
        if (msg?.kind === 'snapshot' && msg.snapshot) onSnapshot?.(msg.snapshot);
      }
    });
    if (role === 'presenter') {
      post({ kind: 'presenter-hello' });
      const cached = parseStorage(localStorage.getItem(LS_SNAP_KEY));
      if (cached?.snapshot) onSnapshot?.(cached.snapshot);
    }
  }

  function publishSnapshot(snapshot) {
    if (role !== 'audience') return;
    post({ kind: 'snapshot', snapshot });
  }

  function sendCommand(type, detail) {
    if (role !== 'presenter') return;
    const extra = detail && typeof detail === 'object' ? detail : {};
    post({ kind: 'command', type, source: 'presenter', ...extra });
  }

  global.TriviaHostSync = {
    init,
    publishSnapshot,
    sendCommand,
    CHANNEL_ID,
    LS_CMD_KEY,
    LS_SNAP_KEY,
  };
})(window);