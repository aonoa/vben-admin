export interface PageContext {
  readonly locale: string;
  readonly organizationId: string;
  readonly theme: string;
  readonly userId: string;
}

export interface PlatformSDK {
  readonly context: PageContext;
  readonly signal: AbortSignal;
  can(code: string): boolean;
  navigate(routeName: string): void;
  request(operation: string, payload?: unknown): Promise<unknown>;
}

export type MountPage = (
  container: HTMLElement,
  sdk: PlatformSDK,
) => { unmount(): void };

export interface ModulePreview {
  frontend_version: string;
  module_code: string;
  module_version: string;
  pages: {
    expose: string;
    path: string;
    permission_code: string;
    permissions: {
      permission_code: string;
      public_operations: string[];
    }[];
    route_name: string;
  }[];
  protocol_version: number;
  remote_name: string;
  schema_version: number;
  sdk_version: string;
}

export interface AccessSnapshot {
  activeMember: boolean;
  buttonCodes: readonly string[];
  moduleCode: string;
  moduleVersion: string;
  organizationId: string;
  permissions: readonly string[];
  routes: readonly string[];
  userId: string;
}
