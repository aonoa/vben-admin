<script lang="ts" setup>
import type { UserListItem } from '#/api';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { getUserDeptBinding } from '#/api/system/user-dept-binding';
import {
  getBindingRoleIds,
  getUserRoleBinding,
} from '#/api/system/user-role-binding';
import { useOrganizationStore } from '#/store';

import { normalizeDeptId } from './helpers';
import { saveUserWithBindings } from './save-user';
import { createUserFormSchemas } from './schemas';

defineOptions({
  name: 'FormModelDemo',
});

const emit = defineEmits(['success']);
const id = ref();
const organizationStore = useOrganizationStore();
type UserFormValues = Omit<UserListItem, 'id'> & {
  deptId?: string;
  role?: Array<number | string> | number | string;
  roleIds?: Array<number | string>;
  roleNames?: string[];
};

const [Form, formApi] = useVbenForm({
  showDefaultActions: false,
  ...createUserFormSchemas(() => organizationStore.currentOrganizationId),
});

function isPlainEmptyObject(obj: unknown): obj is Record<string, never> {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    !Array.isArray(obj) &&
    Object.keys(obj).length === 0
  );
}

async function ensureCurrentOrganization() {
  if (!organizationStore.currentOrganization) {
    await organizationStore.loadMyOrganizations();
  }
  return organizationStore.currentOrganization;
}

const [Modal, modalApi] = useVbenModal<UserListItem>({
  fullscreenButton: false,
  destroyOnClose: true,
  onCancel() {
    modalApi.close();
  },
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (valid) {
      modalApi.lock();
      const data = (await formApi.getValues()) as UserFormValues;
      const { deptId, role, roleIds, roleNames, ...userData } = data;
      let fallbackRoleIds: Array<number | string>;
      if (Array.isArray(role)) {
        fallbackRoleIds = role;
      } else if (role === undefined) {
        fallbackRoleIds = [];
      } else {
        fallbackRoleIds = [role];
      }
      const selectedRoleIds = roleIds ?? fallbackRoleIds;
      void roleNames;
      const departmentId = normalizeDeptId(deptId);
      try {
        const organization = await ensureCurrentOrganization();
        if (!organization?.id) {
          message.error('请先选择当前组织');
          return;
        }
        await saveUserWithBindings({
          data: { ...userData, dept: departmentId },
          isDefaultOrganization: organization.code === 'default',
          organizationId: organization.id,
          roleIds: selectedRoleIds,
          userId: id.value,
        });
        modalApi.close();
        emit('success');
      } finally {
        modalApi.lock(false);
      }
    }
  },
  onOpenChange(isOpen: boolean) {
    if (isOpen) {
      formApi.resetForm();
      const data = modalApi.getData();
      if (!data || isPlainEmptyObject(data)) {
        modalApi.setState({ title: '添加用户' });
        id.value = undefined;
        formApi.setFieldValue('deptId', undefined);
        formApi.setFieldValue('roleIds', []);
      } else {
        modalApi.setState({ title: '编辑用户' });
        formApi.setValues(data, false);
        id.value = data.id;
        if (data.id) {
          void ensureCurrentOrganization().then((organization) => {
            const currentOrganizationId = organization?.id;
            if (!currentOrganizationId) {
              return;
            }
            void getUserRoleBinding(data.id, currentOrganizationId).then(
              (binding) => {
                const roleIds =
                  data.roleIds && data.roleIds.length > 0
                    ? data.roleIds
                    : getBindingRoleIds(binding);
                formApi.setFieldValue('roleIds', roleIds);
              },
            );
            void getUserDeptBinding(data.id, currentOrganizationId).then(
              (binding) => {
                formApi.setFieldValue('deptId', binding?.deptId);
              },
            );
          });
        }
      }
    }
  },
  title: '新增用户',
});
</script>
<template>
  <Modal>
    <Form />
  </Modal>
</template>
