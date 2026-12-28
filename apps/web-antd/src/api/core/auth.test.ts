import { beforeEach, describe, expect, it, vi } from 'vitest';

import { logoutApi, refreshTokenApi } from './auth';

const post = vi.hoisted(() => vi.fn());

vi.mock('#/api/request', () => ({
  requestClient: { post },
}));

describe('auth API', () => {
  beforeEach(() => {
    post.mockClear();
  });

  it('sends an empty JSON object and the refresh action when renewing a session', async () => {
    await refreshTokenApi();

    expect(post).toHaveBeenCalledWith(
      '/auth-api/v1/refresh',
      {},
      {
        headers: { 'X-Action': 'refreshToken' },
        withCredentials: true,
      },
    );
  });

  it('sends an empty JSON object when logging out', async () => {
    await logoutApi();

    expect(post).toHaveBeenCalledWith(
      '/auth-api/v1/logout',
      {},
      {
        withCredentials: true,
      },
    );
  });
});
