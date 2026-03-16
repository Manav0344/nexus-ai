import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexus_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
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

// Streaming helper for SSE endpoints
export const streamRequest = async (endpoint, body, onDelta, onDone, onError) => {
  const token = localStorage.getItem('nexus_token');
  const baseURL = import.meta.env.VITE_API_URL || '/api';

  try {
    const response = await fetch(`${baseURL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const err = await response.json();
      onError?.(err.error || 'Request failed');
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === 'delta' || data.content) onDelta?.(data.content || data);
            if (data.type === 'done' || data.done) onDone?.(data);
            if (data.type === 'error') onError?.(data.error);
            if (data.type === 'chatId') onDone?.({ chatId: data.chatId, partial: true });
          } catch {/* skip malformed */}
        }
      }
    }
  } catch (err) {
    onError?.(err.message);
  }
};
