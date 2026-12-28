import type { MountPage } from '../contract';

import { createElement } from 'react';
import { createRoot } from 'react-dom/client';

import { containerFor, createContracts } from './contracts';

export const mount: MountPage = (container, sdk) => {
  const root = createRoot(container);
  const model = createContracts(sdk, render);
  function render() {
    root.render(
      createElement(
        'section',
        null,
        createElement('h2', null, `合同管理 · ${sdk.context.organizationId}`),
        createElement(
          'p',
          null,
          model.message || `可见合同 ${model.items.length} 份`,
        ),
        ...model.items.map((item) =>
          createElement(
            'p',
            { key: item.id },
            createElement(
              'label',
              null,
              createElement('input', {
                type: 'radio',
                checked: model.selected === item.id,
                onChange: () => {
                  model.selected = item.id;
                  render();
                },
              }),
              ` ${item.title} · ${item.approved ? '已审批' : '待审批'}`,
            ),
          ),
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
      ),
    );
  }
  void model.load();
  return { unmount: () => root.unmount() };
};

export const { get, init } = containerFor(mount);
