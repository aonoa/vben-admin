import type {
  AccessSnapshot,
  ModulePreview,
  MountPage,
  PageContext,
  PlatformSDK,
} from './contract';

import { satisfies } from 'semver';

interface HostAdapters {
  loaders: ReadonlyMap<
    string,
    (signal: AbortSignal) => Promise<{ mount: MountPage }>
  >;
  navigate(routeName: string): void;
  request(
    operation: string,
    payload: unknown,
    context: PageContext,
    signal: AbortSignal,
  ): Promise<unknown>;
}

const sdkVersion = '1.0.0';
const sdkRange = /^>=\d+\.\d+\.\d+ <\d+\.\d+\.\d+$/;

function authorize(
  preview: ModulePreview,
  routeName: string,
  context: PageContext,
  access: AccessSnapshot,
) {
  if (
    preview.schema_version !== 1 ||
    preview.protocol_version !== 1 ||
    !sdkRange.test(preview.sdk_version) ||
    !satisfies(sdkVersion, preview.sdk_version)
  ) {
    throw new Error('incompatible_version');
  }

  const page = preview.pages.find((item) => item.route_name === routeName);
  if (
    !page ||
    !context.organizationId ||
    !context.userId ||
    !access.activeMember ||
    access.organizationId !== context.organizationId ||
    access.userId !== context.userId ||
    access.moduleCode !== preview.module_code ||
    access.moduleVersion !== preview.module_version ||
    !access.routes.includes(routeName)
  ) {
    throw new Error('access_denied');
  }

  const allowed = page.permissions.filter(
    (item) =>
      item.permission_code.startsWith(`${preview.module_code}.`) &&
      access.permissions.includes(item.permission_code),
  );
  if (!allowed.some((item) => item.permission_code === page.permission_code)) {
    throw new Error('access_denied');
  }
  if (!page.expose.startsWith('./')) {
    throw new Error('unknown_export');
  }

  return {
    buttons: new Set(
      allowed
        .map((item) => item.permission_code)
        .filter((code) => access.buttonCodes.includes(code)),
    ),
    entry: `${preview.remote_name}/${page.expose.slice(2)}`,
    operations: new Set(allowed.flatMap((item) => item.public_operations)),
    routes: new Set(access.routes),
  };
}

export function createModuleHost(
  container: HTMLElement,
  adapters: HostAdapters,
) {
  let current: AbortController | undefined;
  let instance: ReturnType<MountPage> | undefined;

  function unmount() {
    const previous = current;
    const page = instance;
    current = undefined;
    instance = undefined;
    previous?.abort();
    try {
      page?.unmount();
    } finally {
      container.replaceChildren();
    }
  }

  async function open(
    preview: ModulePreview,
    routeName: string,
    context: PageContext,
    access: AccessSnapshot,
  ) {
    unmount();
    const grants = authorize(preview, routeName, context, access);
    const load = adapters.loaders.get(grants.entry);
    if (!load) {
      throw new Error('unknown_export');
    }

    current = new AbortController();
    const { signal } = current;
    const { locale, organizationId, theme, userId } = context;
    const snapshot = Object.freeze({ locale, organizationId, theme, userId });
    const sdk: PlatformSDK = {
      can: (code) => !signal.aborted && grants.buttons.has(code),
      context: snapshot,
      navigate(target) {
        signal.throwIfAborted();
        if (!grants.routes.has(target)) {
          throw new Error('access_denied');
        }
        adapters.navigate(target);
      },
      async request(operation, payload) {
        signal.throwIfAborted();
        if (!grants.operations.has(operation)) {
          throw new Error('access_denied');
        }
        const result = await adapters.request(
          operation,
          payload,
          snapshot,
          signal,
        );
        signal.throwIfAborted();
        return result;
      },
      signal,
    };

    try {
      const page = await load(signal);
      if (signal.aborted) {
        return;
      }
      if (typeof page?.mount !== 'function') {
        throw new TypeError('invalid_export');
      }
      const mounted = page.mount(container, sdk);
      if (typeof mounted?.unmount !== 'function') {
        throw new TypeError('invalid_export');
      }
      if (signal.aborted) {
        mounted.unmount();
        return;
      }
      instance = mounted;
    } catch (error) {
      if (!signal.aborted) {
        unmount();
        throw error;
      }
    }
  }

  return { open, unmount };
}
