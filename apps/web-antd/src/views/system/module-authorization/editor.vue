<script lang="ts" setup>
import type {
  ModuleAuthorization,
  ModuleChange,
} from '#/api/system/module-authorization';

import { computed, ref } from 'vue';

import {
  Alert,
  Checkbox,
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
  Switch,
} from 'ant-design-vue';

const props = defineProps<{
  current: ModuleAuthorization;
  initial: ModuleChange;
  busy: boolean;
}>();
const emit = defineEmits<{ cancel: []; preview: [change: ModuleChange] }>();
const action = props.initial.action;
const role = ref({
  enabled: true,
  name: '',
  scope: 'self',
  ...props.initial.role,
});
const member = ref({ ...props.initial.member });
const delegation = ref({ ...member.value.delegation });
const permissions = computed(() =>
  props.current.operations.filter((item) =>
    props.current.permissions.includes(item.value),
  ),
);
const scopeOptions = computed(() => [
  { value: 'self', label: '仅本人' },
  ...(props.current.administrator
    ? [
        { value: 'all', label: '全组织' },
        { value: 'self_dept', label: '本部门' },
        { value: 'self_dept_and_child', label: '本部门及下级' },
      ]
    : []),
  ...(props.current.departments.length > 0
    ? [{ value: 'custom_depts', label: '指定部门' }]
    : []),
]);
const title = computed(() => {
  switch (action) {
    case 'save_role': {
      return role.value.id ? '编辑授权角色' : '新增授权角色';
    }
    case 'delegate': {
      return '委派模块管理';
    }
    case 'join': {
      return '加入模块';
    }
    case 'restore': {
      return '恢复成员';
    }
    default: {
      return '调整角色与有效期';
    }
  }
});
const users = computed(() =>
  props.current.users.filter(
    (user) =>
      action !== 'join' ||
      !props.current.members.some((item) => item.userId === user.value),
  ),
);
const roles = computed(() =>
  props.current.roles
    .filter((item) => !item.organizationRole && item.enabled)
    .map((item) => ({ value: item.id, label: item.name })),
);
const invalid = computed(() => {
  if (action === 'save_role')
    return (
      !role.value.name.trim() ||
      !role.value.permissions?.length ||
      (role.value.scope === 'custom_depts' && !role.value.departments?.length)
    );
  if (action === 'delegate')
    return (
      !delegation.value.users?.length || !delegation.value.permissions?.length
    );
  return !member.value.userId;
});
function preview() {
  if (action === 'save_role') {
    emit('preview', { action, role: role.value });
    return;
  }
  emit('preview', {
    action,
    member: { ...member.value, delegation: delegation.value },
  });
}
</script>
<template>
  <Modal
    open
    :title="title"
    :width="580"
    ok-text="预览变更"
    :confirm-loading="busy"
    :ok-button-props="{ disabled: invalid }"
    @cancel="emit('cancel')"
    @ok="preview"
  >
    <Form layout="vertical" class="mt-4">
      <template v-if="action === 'save_role'">
        <Form.Item v-if="current.administrator" label="关联组织角色">
          <Select
            v-model:value="role.organizationRole"
            :disabled="!!role.id"
            allow-clear
            placeholder="不关联，创建独立模块角色"
            :options="current.organizationRoles"
          />
          <div class="mt-1 text-xs text-muted-foreground">
            关联后仅对显式绑定该组织角色且已加入模块的成员生效。
          </div>
        </Form.Item>
        <Form.Item label="角色名称" required>
          <Input v-model:value="role.name" :maxlength="48" />
        </Form.Item>
        <Form.Item label="允许操作" required>
          <Checkbox.Group
            v-model:value="role.permissions"
            :options="permissions"
          />
        </Form.Item>
        <Form.Item label="数据范围" required>
          <Select v-model:value="role.scope" :options="scopeOptions" />
        </Form.Item>
        <Form.Item
          v-if="role.scope === 'custom_depts'"
          label="指定部门"
          required
        >
          <Select
            v-model:value="role.departments"
            mode="multiple"
            :options="current.departments"
            option-filter-prop="label"
          />
        </Form.Item>
        <Form.Item label="启用">
          <Switch v-model:checked="role.enabled" />
        </Form.Item>
      </template>
      <template v-else>
        <Form.Item label="组织成员" required>
          <Select
            v-model:value="member.userId"
            :disabled="action !== 'join'"
            placeholder="请选择组织成员"
            show-search
            :options="users"
            option-filter-prop="label"
          />
        </Form.Item>
        <template v-if="action === 'delegate'">
          <Alert
            message="仅委派管理资格，不授予业务访问。受托人不能转授、给自己加权或修改组织角色。"
            type="info"
            show-icon
            class="mb-3"
          />
          <Form.Item label="允许管理的人员" required>
            <Select
              v-model:value="delegation.users"
              mode="multiple"
              :options="
                current.users.filter((item) => item.value !== member.userId)
              "
              option-filter-prop="label"
            />
          </Form.Item>
          <Form.Item label="可分配的操作" required>
            <Checkbox.Group
              v-model:value="delegation.permissions"
              :options="permissions"
            />
          </Form.Item>
          <Form.Item label="可分配的部门（不选时仅允许授予本人范围）">
            <Select
              v-model:value="delegation.departments"
              mode="multiple"
              :options="current.departments"
              option-filter-prop="label"
            />
          </Form.Item>
        </template>
        <template v-else>
          <Form.Item label="模块角色">
            <Select
              v-model:value="member.roles"
              mode="multiple"
              placeholder="可只加入，不分配角色"
              :options="roles"
              option-filter-prop="label"
            />
          </Form.Item>
          <Form.Item label="到期时间">
            <DatePicker
              v-model:value="member.expires"
              show-time
              value-format="YYYY-MM-DDTHH:mm:ssZ"
              placeholder="长期有效"
              class="w-full"
            />
          </Form.Item>
          <Alert
            message="清空模块角色不影响已有组织角色。要停止该成员全部模块访问，请停用成员。"
            type="info"
            show-icon
          />
        </template>
      </template>
    </Form>
  </Modal>
</template>
