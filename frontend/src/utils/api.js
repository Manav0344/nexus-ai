import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexus_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nexus_token');
      localStorage.removeItem('nexus_user');
      window.location.href = '/auth';
    }
    return Promise.reject(err);
  }
);

export default api;

export const streamRequest = async (endpoint, body, onDelta, onDone, onError) => {
  const token   = localStorage.getItem('nexus_token');
  const baseURL = import.meta.env.VITE_API_URL || '/api';

  try {
    const response = await fetch(`${baseURL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(body || {}),
    });

    if (!response.ok) {
      let errMsg = `HTTP ${response.status}`;
      try { const j = await response.json(); errMsg = j.error || errMsg; } catch {}
      onError?.(errMsg);
      return;
    }

    const reader  = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer    = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;

        try {
          const data = JSON.parse(trimmed.slice(6));

          if (data.type === 'delta' && data.content) {
            onDelta?.(data.content);
          } else if (data.content && !data.type) {
            onDelta?.(data.content);
          }

          if (data.type === 'done') {
            onDone?.(data);
          }
          if (data.type === 'chatId') {
            onDone?.({ chatId: data.chatId, partial: true });
          }
          if (data.type === 'error') {
            onError?.(data.error);
          }
          if (data.done === true) {
            onDone?.(data);
          }
        } catch {
          // skip malformed lines
        }
      }
    }

    if (buffer.trim().startsWith('data: ')) {
      try {
        const data = JSON.parse(buffer.trim().slice(6));
        if (data.content) onDelta?.(data.content);
        if (data.type === 'done' || data.done) onDone?.(data);
      } catch {}
    }

  } catch (err) {
    onError?.(err.message || 'Network error');
  }
};