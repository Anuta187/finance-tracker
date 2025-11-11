// src/api/api.js
const API = import.meta.env.VITE_API_URL;

export class AppError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }
}

// маппинг "технический статус -> понятное сообщение"
const friendly = (status, text) => {
  if (status === 401) return 'Неверный email или пароль.';
  if (status === 409) return 'Пользователь с таким email уже существует.';
  if (status === 400) return 'Некорректные данные. Проверьте поля.';
  if (status >= 500) return 'Сервер недоступен. Попробуйте позже.';
  return text || `Ошибка ${status}`;
};

// единая обёртка над fetch
export async function api(path, { method = 'GET', body, token } = {}) {
  try {
    const res = await fetch(`${API}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    // читаем как текст и пробуем распарсить JSON
    const text = await res.text();
    const data = text
      ? (() => {
          try { return JSON.parse(text); } catch { return text; }
        })()
      : null;

    if (!res.ok) {
      const message = typeof data === 'string' ? data : data?.error;
      throw new AppError(friendly(res.status, message), res.status);
    }
    return data;
  } catch (e) {
    // сетевые ошибки fetch в браузере — это TypeError
    if (e.name === 'TypeError') throw new AppError('Нет соединения с сервером.', 0);
    throw e instanceof AppError ? e : new AppError(e.message || 'Неизвестная ошибка', 0);
  }
}
