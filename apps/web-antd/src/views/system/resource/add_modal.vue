<script lang="ts" setup>
import type { ResourceListItem } from '#/api/system/resource';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import type { VbenFormProps } from '#/adapter/form';

import { useVbenForm } from '#/adapter/form';
import { AddResource, UpdateResource } from '#/api/system/resource';

import { formSchemas } from './schemas';

defineOptions({
  name: 'FormModelDemo',
});

const emit = defineEmits(['success']);
const id = ref();

type ResourceSubmitValues = Omit<ResourceListItem, 'id'>;

const [Form, formApi] = useVbenForm<
  ResourceSubmitValues,
  ResourceSubmitValues
>({
  showDefaultActions: false,
  ...(formSchemas as VbenFormProps<
    ResourceSubmitValues,
    ResourceSubmitValues
  >),
});

function isPlainEmptyObject(obj: unknown): obj is Record<string, never> {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    !Array.isArray(obj) &&
    Object.keys(obj).length === 0
  );
}

const [Modal, modalApi] = useVbenModal<ResourceListItem>({
  fullscreenButton: false,
  destroyOnClose: true,
  onCancel() {
    modalApi.close();
  },
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (valid) {
      modalApi.lock();
      const data = await formApi.getValues();
      try {
        await (id.value ? UpdateResource(id.value, data) : AddResource(data));
        modalApi.close();
        emit('success');
      } finally {
        modalApi.lock(false);
      }
    }
  },
  onOpenChange(isOpen: boolean) {
    if (isOpen) {
      const data = modalApi.getData();
      if (!data) return;
      if (isPlainEmptyObject(data)) {
        modalApi.setState({ title: '添加资源' });
        formApi.reset();
        id.value = undefined;
      } else {
        modalApi.setState({ title: '编辑资源' });
        formApi.setValues(data, false);
        id.value = data.id;
      }
    }
  },
  title: '新增API',
});
</script>
<template>
  <Modal>
    <Form />
  </Modal>
</template>
