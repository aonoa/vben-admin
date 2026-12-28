import type { MountPage, PlatformSDK } from '../contract';

interface Contract {
  approved: boolean;
  id: string;
  title: string;
}

export function createContracts(sdk: PlatformSDK, render: () => void) {
  const model = {
    busy: false,
    items: [] as Contract[],
    message: '',
    selected: '',
    load: async () => {
      await run(async () => {
        const response = (await sdk.request('contract.ListContracts')) as {
          items: Contract[];
        };
        if (!Array.isArray(response?.items))
          throw new Error('invalid_contracts');
        model.items = response.items;
        if (!model.items.some((item) => item.id === model.selected))
          model.selected = model.items[0]?.id ?? '';
      });
    },
    approve: async () => {
      if (!model.selected || !sdk.can('crm.contract.approve')) return;
      await run(async () => {
        const updated = (await sdk.request('contract.ApproveContract', {
          id: model.selected,
        })) as Contract;
        model.items = model.items.map((item) =>
          item.id === updated.id ? updated : item,
        );
      });
    },
  };
  async function run(action: () => Promise<void>) {
    if (model.busy || sdk.signal.aborted) return;
    model.busy = true;
    model.message = '';
    render();
    try {
      await action();
    } catch {
      model.message = '请求未完成，请刷新确认业务状态。';
    } finally {
      model.busy = false;
      if (!sdk.signal.aborted) render();
    }
  }
  return model;
}

export function containerFor(mount: MountPage) {
  return {
    get: async (expose: string) => {
      if (expose !== './Contracts') throw new Error('unknown_export');
      return () => ({ mount });
    },
    init: () => Promise.resolve(),
  };
}
