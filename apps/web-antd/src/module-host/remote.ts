import type { MountPage } from './contract';

interface Remote {
  get(expose: string): Promise<() => { mount: MountPage }>;
  init(scope: object): Promise<void> | void;
}

const limit = 8 * 1024 * 1024;

export async function fetchEntry(
  code: string,
  version: string,
  digest: string,
  signal: AbortSignal,
) {
  if (
    !/^[a-z][a-z0-9_]*$/.test(code) ||
    !/^\d+\.\d+\.\d+$/.test(version) ||
    !/^sha256:[a-f0-9]{64}$/.test(digest)
  ) {
    throw new Error('invalid_entry');
  }
  const response = await fetch(
    `/module-assets/${code}/${version}/remoteEntry.js`,
    {
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
    },
  );
  if (!response.ok || Number(response.headers.get('content-length')) > limit)
    throw new Error('missing_entry');
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength === 0 || bytes.byteLength > limit)
    throw new Error('invalid_entry');
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  const actual = [...new Uint8Array(hash)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
  if (`sha256:${actual}` !== digest) throw new Error('invalid_digest');
  signal.throwIfAborted();
  return bytes;
}

export async function loadRemote(
  bytes: ArrayBuffer,
  expose: string,
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  const url = URL.createObjectURL(
    new Blob([bytes], { type: 'text/javascript' }),
  );
  try {
    const remote: Remote = await import(url);
    signal.throwIfAborted();
    await remote.init({});
    const factory = await remote.get(expose);
    signal.throwIfAborted();
    return factory();
  } finally {
    URL.revokeObjectURL(url);
  }
}
