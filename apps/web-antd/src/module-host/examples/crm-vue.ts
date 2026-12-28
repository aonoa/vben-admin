import type { MountPage } from '../contract';

import { createApp, h as createElement, ref } from 'vue';

import { containerFor, createContracts } from './contracts';

export const mount: MountPage = (container, sdk) => {
  const revision = ref(0);
  const model = createContracts(sdk, () => {
    revision.value++;
  });
  const app = createApp({
    render: () =>
      createElement('section', { 'data-revision': revision.value }, [
        createElement('h2', `合同管理 · ${sdk.context.organizationId}`),
        createElement(
          'p',
          model.message || `可见合同 ${model.items.length} 份`,
        ),
        ...model.items.map((item) =>
          createElement('p', { key: item.id }, [
            createElement('label', [
              createElement('input', {
                type: 'radio',
                checked: model.selected === item.id,
                onChange: () => {
                  model.selected = item.id;
                  revision.value++;
                },
              }),
              ` ${item.title} · ${item.approved ? '已审批' : '待审批'}`,
            ]),
          ]),
        ),
        sdk.can('crm.contract.approve') &&
          createElement(
            'button',
            {
              disabled:
                model.busy ||
                !model.selected ||
                model.items.find((item) => item.id === model.selected)
                  ?.approved,
              onClick: model.approve,
            },
            '审批合同',
          ),
        createElement(
          'button',
          { disabled: model.busy, onClick: model.load },
          '刷新列表',
        ),
      ]),
  });
  app.mount(container);
  void model.load();
  return { unmount: () => app.unmount() };
};

export const { get, init } = containerFor(mount);
