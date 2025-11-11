import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api, AppError } from '../../api'

const ok = (body, status = 200, headers = { 'content-type': 'application/json' }) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers }));

beforeEach(() => {
  global.fetch = vi.fn();
});

describe('api', () => {
  it('возвращает JSON при 200', async () => {
    global.fetch.mockImplementation(() => ok({ hello: 'world' }));
    const data = await api('/ping');
    expect(data.hello).toBe('world');
  });

  it('бросает AppError с дружелюбным текстом при 401', async () => {
    global.fetch.mockImplementation(() =>
      Promise.resolve(new Response(JSON.stringify({ error: 'Invalid creds' }), {
        status: 401, headers: { 'content-type': 'application/json' }
      }))
    );
    await expect(api('/auth/login', { method: 'POST', body: {} }))
      .rejects.toEqual(expect.objectContaining({
        name: 'AppError',
        status: 401,
        message: 'Неверный email или пароль.'
      }));
  });

  it('офлайн → AppError с текстом про соединение', async () => {
    global.fetch.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
    await expect(api('/any')).rejects.toEqual(expect.objectContaining({
      name: 'AppError',
      message: 'Нет соединения с сервером.'
    }));
  });
});
