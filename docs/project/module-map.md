# Module Map

本文把 `web-antd` 的主要页面、API 模块和后端服务做一层对照，便于功能定位。

## 1. 页面到 API 的对应关系

| 页面目录 | 主要文件 | 对应 API 模块 | 后端服务 | 备注 |
| --- | --- | --- | --- | --- |
| `views/system/user/**` | `index.vue`、`add_modal.vue` | `src/api/core/user.ts`、`src/api/system/organization.ts`、`src/api/system/user-role-binding.ts`、`src/api/system/user-dept-binding.ts`、`src/api/system/dept.ts` | user + admin | 用户资料增删改由 user 按 admin 范围快照执行；组织成员关系、角色绑定和部门绑定由 admin 管理；新增组织成员与部门绑定由 admin 原子写入 |
| `views/system/role/**` | `list.vue`、`modules/form.vue` | `src/api/system/role.ts`、`src/api/system/menu.ts`、`src/store/organization.ts` | admin | 角色管理依赖菜单树，并按当前组织筛选和维护 |
| `views/system/menu/**` | `list.vue`、`modules/form.vue` | `src/api/system/menu.ts` | admin | 菜单 CRUD、名称/路径校验 |
| `views/system/organization/**` | `index.vue`、`modules/form.vue` | `src/api/system/organization.ts` | admin | 组织 CRUD、组织成员维护 |
| `views/system/dept/**` | `list.vue`、`modules/form.vue` | `src/api/system/dept.ts`、`src/store/organization.ts` | admin | 部门树跟随当前组织筛选和维护 |
| `views/system/resource/**` | `index.vue`、`add_modal.vue` | `src/api/system/resource.ts` | admin | 资源管理 |
| `views/system/api/**` | `index.vue`、`add_modal.vue`、`sync_routes_modal.vue` | `src/api/system/api.ts` | admin | API 目录、walk-routes；同步路由弹窗对未登记路由批量补资源组并调用 `AddApi` |
| `views/system/platform/service/**` | `index.vue`、`add_modal.vue` | `src/api/system/platform.ts` | admin | 服务注册 |
| `views/system/platform/module/**` | `index.vue`、`deployment.vue` | `src/api/system/module-catalog.ts`、`src/api/system/module-deployment.ts` | admin | 候选模块、实例健康、签名发布与回滚、安装与卸载预检、托管节点及任务重试 |
| `views/_core/module/` | `page.vue`、`src/module-host/` | `src/api/core/menu.ts`、生成客户端 `adminServiceInvokeModule` | admin → 已批准业务服务 | 当前组织的动态页面、SDK 操作与卸载 |
| `views/system/module-authorization/**` | `index.vue`、`editor.vue` | `src/api/system/module-authorization.ts` | admin | 模块开通、角色与数据范围、成员、委派和变更预览 |
| `views/system/platform/projection-source/**` | `index.vue`、`add_modal.vue` | `src/api/system/platform.ts` | admin | 投影源状态治理 |
| `views/log/**` | `system.vue`、`log_info.vue` | `src/api/system/log.ts` | admin | 系统日志 |
| `views/_core/messages/inbox.vue` | `inbox.vue` | `src/api/system/site-message.ts`、`src/store/organization.ts` | common | 站内信收件箱、已读/未读切换；按当前组织请求头过滤 |
| `views/_core/messages/manage.vue` | `manage.vue` | `src/api/system/site-message.ts`、`src/store/organization.ts` | common + admin 菜单 | 当前组织全员发布、发布记录、草稿、定时发布、撤回 |
| `views/_core/profile/**` | `index.vue`、`base-setting.vue` | `src/api/core/user.ts` | user | 个人资料、密码设置 |
| `views/_core/authentication/**` | `login.vue` 等 | `src/api/core/auth.ts` | auth | 登录、登出、刷新 token |
| `views/dashboard/**` | `analytics/**`、`workspace/**` | 无稳定业务 API 依赖 | 本地示例 / 组合态 | 当前有类型问题，见 known-issues |

全局壳层补充：

| 位置 | 主要文件 | 对应 API / Store | 后端服务 | 备注 |
| --- | --- | --- | --- | --- |
| 头部组织切换 | `layouts/basic.vue` | `src/store/organization.ts`、`src/api/system/organization.ts`、`src/router/guard.ts`、`src/api/request.ts` | admin + auth/gateway | 调用 `/admin-api/v1/my/organizations` 和 `/admin-api/v1/my/current-organization`；当前组织经校验后作为 `x-organization-id` 参与 gateway/auth 授权；切换后重建动态菜单/路由并刷新当前页面 |

## 2. 菜单与路由生成链路

| 环节 | 文件 | 作用 |
| --- | --- | --- |
| 当前组织请求头 | `src/api/request.ts` | 当前组织经 `src/store/organization.ts` 校验后附加 `x-organization-id` |
| 拉取当前用户菜单 | `src/api/core/menu.ts` | 调 `/admin-api/v1/menus/current`，返回当前组织 scope 下的菜单 |
| 动态菜单生成 | `src/router/access.ts` | 把后端菜单映射成本地可访问路由 |
| 守卫触发点 | `src/router/guard.ts` | 登录后拉用户信息和组织列表、生成动态路由；组织切换后可主动重建菜单/路由 |
| 组件查找 | `import.meta.glob('../views/**/*.vue')` | 根据后端 `component` 字段匹配页面 |

## 3. API 改动时前端应该动哪里

### 3.1 改普通手写 API

一般涉及：

- `src/api/core/**` 或 `src/api/system/**`
- 对应页面 `src/views/**`
- 必要时 `src/router/**`

### 3.2 改 OpenAPI 契约

一般涉及：

1. 后端 `make frontend-api`
2. 前端 `openapi.yaml`
3. `src/api/generated/**`
4. 手写 wrapper 或页面调用点

### 3.3 改菜单/权限

除了页面代码，还要同步检查：

- `/admin-api/v1/menus/current` 返回结构
- 后端菜单数据中的 `component`、`path`、`name`
- 前端 `views/**` 里是否存在对应组件

## 4. 当前未落地模块

当前 `monorepo` 线已补齐这些消息能力：

- 站内信收件箱：`views/_core/messages/inbox.vue`
- 站内信管理：`views/_core/messages/manage.vue`
- 顶部铃铛未读提醒：`src/layouts/basic.vue`
- 站内信按当前组织隔离；默认组织包含全员，所以默认组织下发布等价于全员发布。

这组能力依赖：

- `/common-api/v1/site-messages/my*`
- `/common-api/v1/site-messages/manage*`
- `/admin-api/v1/menus/current` 下发对应菜单
