import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';
import type { GetWalkRouteReply } from '#/api/system/api';

import { getPopupContainer } from '@vben/utils';

import { GetWalkRouteCached } from '#/api/system/api';
import { getServiceRegistryList } from '#/api/system/platform';

export const formOptions: VbenFormProps = {
  wrapperClass: 'grid-cols-8',
  compact: true,
  // 默认展开
  collapsed: false,
  schema: [
    {
      component: 'Input',
      componentProps: {
        class: 'w-full',
        allowClear: true,
      },
      formItemClass: 'col-span-2',
      fieldName: 'description',
      label: '描述',
    },
    {
      component: 'ApiSelect',
      componentProps: {
        class: 'w-full',
        allowClear: true,
        showSearch: true,
        filterOption: true,
        optionFilterProp: 'label',
        placeholder: '请选择',
        getPopupContainer,
        listHeight: 320,
        listItemHeight: 32,
        virtual: true,
        // 菜单接口转options格式
        afterFetch: (data: GetWalkRouteReply) => {
          // 同一路径可能对应多个方法，查询只按路径过滤，按 URL 去重
          const urls = new Set<string>();
          return (data?.items ?? []).flatMap((item: any) => {
            if (!item.url || urls.has(item.url)) {
              return [];
            }
            urls.add(item.url);
            return [{ label: item.url, value: item.url }];
          });
        },
        // 菜单接口
        api: GetWalkRouteCached,
      },
      formItemClass: 'col-span-2',
      fieldName: 'path',
      label: '路径',
    },
    {
      component: 'Select',
      componentProps: {
        class: 'w-full',
        allowClear: true,
        options: [
          {
            label: 'GET',
            value: 'GET',
          },
          {
            label: 'POST',
            value: 'POST',
          },
          {
            label: 'PUT',
            value: 'PUT',
          },
          {
            label: 'DELETE',
            value: 'DELETE',
          },
          {
            label: 'PATCH',
            value: 'PATCH',
          },
        ],
      },
      formItemClass: 'col-span-2',
      fieldName: 'method',
      label: '方法',
    },
    {
      component: 'Input',
      componentProps: {
        class: 'w-full',
        allowClear: true,
      },
      formItemClass: 'col-span-2',
      fieldName: 'resourcesGroup',
      label: '资源组',
    },
  ],

  // 控制表单是否显示折叠按钮
  showCollapseButton: false,
  submitButtonOptions: {
    content: '查询',
  },
  // 是否在字段值改变时提交表单
  submitOnChange: false,
  // 按下回车时是否提交表单
  submitOnEnter: false,
};

export const gridSchemas: VxeGridProps<any> = {
  checkboxConfig: {
    highlight: true,
    // labelField: 'name',
  },
  toolbarConfig: {
    refresh: true, // 刷新
    print: false, // 打印
    export: false, // 导出
    custom: true, // 自定义列
    // zoom: true, // 最大化最小化
  },
  height: 'auto',
  columns: [
    { field: 'id', width: 60, visible: false },
    { field: 'description', title: '描述' },
    { field: 'module', title: '所属模块' },
    { field: 'moduleDescription', title: '模块描述' },
    { field: 'path', title: '路径' },
    { field: 'method', title: '方法' },
    { field: 'resourcesGroup', title: '资源组' },
    {
      field: 'action',
      width: 200,
      title: '操作',
      align: 'center',
      slots: { default: 'action' },
      fixed: 'right',
    },
  ],
  showOverflow: false,
};

export function createApiFormSchemas(
  onServiceChange?: (serviceCode: string, serviceName: string) => void,
): VbenFormProps {
  return {
    schema: [
      {
        component: 'Input',
        componentProps: {
          placeholder: '请输入',
        },
        formItemClass: 'col-span-5',
        fieldName: 'description',
        label: '描述',
      },
      {
        component: 'ApiSelect',
        componentProps: {
          class: 'w-full',
          allowClear: true,
          showSearch: true,
          filterOption: true,
          optionFilterProp: 'label',
          placeholder: '请选择服务',
          api: getServiceRegistryList,
          afterFetch: (
            data: Awaited<ReturnType<typeof getServiceRegistryList>>,
          ) => {
            return (data?.items ?? []).map((item) => ({
              label: item.serviceName || item.serviceCode || '',
              value: item.serviceCode || '',
            }));
          },
        },
        formItemClass: 'col-span-5',
        fieldName: 'module',
        label: '所属模块',
      },
      {
        component: 'Input',
        componentProps: {
          placeholder: '请输入',
        },
        formItemClass: 'col-span-5',
        fieldName: 'moduleDescription',
        label: '模块描述',
      },
      {
        // 组件需要在 #/adapter.ts内注册，并加上类型
        component: 'ApiSelect',
        // 对应组件的参数
        componentProps: {
          class: 'w-full',
          allowClear: true,
          showSearch: true,
          filterOption: true,
          optionFilterProp: 'label',
          placeholder: '请选择',
          getPopupContainer,
          listHeight: 320,
          listItemHeight: 32,
          virtual: true,
          // 菜单接口转options格式
          afterFetch: (data: GetWalkRouteReply) => {
            return (
              data?.items?.map((item: any) => ({
                label: `${item.method}  ${item.url}`,
                value: `${item.method}:${item.url}`,
              })) ?? []
            );
          },
          // 菜单接口
          api: GetWalkRouteCached,
        },
        formItemClass: 'col-span-5',
        fieldName: 'path',
        label: '路径',
        rules: 'required',
      },
      {
        component: 'Input',
        componentProps: {
          placeholder: '请输入',
        },
        formItemClass: 'col-span-5',
        fieldName: 'resourcesGroup',
        label: '资源组',
        rules: 'required',
      },
    ],
    showDefaultActions: false,
    // 一共三列
    wrapperClass: 'grid-cols-6',
    handleValuesChange(values, fieldsChanged) {
      if (!fieldsChanged.includes('module')) {
        return;
      }
      const serviceCode = String(values.module ?? '');
      if (!serviceCode) {
        return;
      }
      void getServiceRegistryList().then((reply) => {
        const service = reply.items.find(
          (item) => item.serviceCode === serviceCode,
        );
        if (service?.serviceCode) {
          onServiceChange?.(
            service.serviceCode,
            service.serviceName || service.serviceCode,
          );
        }
      });
    },
  };
}
