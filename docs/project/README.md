# web-antd Project Docs

这些文档描述的是当前项目在 `vben-admin/monorepo` 分支上的实际落地方式，不是上游 Vben Admin 的通用说明。

## 快速入口

- [monorepo-overview.md](./monorepo-overview.md)
  - 当前 `web-antd` 的运行链路、菜单模式、API 分层和 OpenAPI 同步方式
- [module-map.md](./module-map.md)
  - 页面目录、API 模块、后端服务之间的对应关系
- [known-issues.md](./known-issues.md)
  - 当前前端版本线已知问题，尤其是 `vue-tsc` 未通过的文件清单

## 阅读顺序建议

1. 先读 [monorepo-overview.md](./monorepo-overview.md) 了解整体结构。
2. 开始改功能前，读 [module-map.md](./module-map.md) 找准页面和接口落点。
3. 跑验证前，读 [known-issues.md](./known-issues.md) 避免把既有错误误判成新问题。

## 模块化平台开发路线（目标设计）

总体架构、阶段依赖及验收用例统一维护在同版本线后端仓库的 `base-server/docs/platform-architecture.md` 第 6、7 节。本机试点已接入签名页面、受控发布和单节点 CRM 托管。

- P0 外部部署试点：先验证页面契约，依次交付只读模块中心、组织与模块授权、受控页面加载和回滚。联合验收 A1–A6。
- P1 单节点托管：复用同一套模块和权限模型，增加安装计划、数据源、节点及部署任务页面。联合验收 A1–A8。

## 阶段 0：本地页面契约

在 `vben-admin` 运行 `pnpm exec vitest run --dom apps/web-antd/src/module-host`。本阶段不增加生产入口，不下载远程脚本，不修改菜单接口。React 仅为样例开发依赖。

- [页面与 SDK 类型](../../apps/web-antd/src/module-host/contract.ts)：页面具名导出 `mount(container, sdk)`，每次挂载返回独立的 `unmount()`。
- [宿主原型](../../apps/web-antd/src/module-host/host.ts)：只接受预先提供的加载器。使用独立传入的授权快照，检查用户、组织、有效成员、模块版本、菜单和查看权限。按钮还需按钮码，请求只能选择已授权的公开操作。请求和导航由测试适配器承接，不接触真实认证信息。
- [CRM 样例](../../apps/web-antd/src/module-host/examples/)：`crm.json` 来自同版本线 `base-server/examples/crm/README.md` 的校验命令。它是页面声明，不是实际用户菜单响应。Vue 和 React 分别实现同一个 `./Contracts` 导出。

切换上下文时先调用 `unmount()`，获得新快照后再调用 `open()`；重新打开也会先清理上一个实例。旧请求与迟到的加载结果失效。`access_denied` 需重新核对授权；`incompatible_version`、`unknown_export`、`invalid_export` 需核对版本和页面实现。加载失败可显式重试，不自动重放业务请求。宿主测试不替代服务端授权和真实联邦制品验证。

## 阶段 1：只读模块中心

默认组织的有效 `root` 可在 **平台治理 → 模块中心** 查看候选模块版本、功能操作、页面键、必需与可选依赖、服务副本、摘要冲突及反向引用。入口由 admin 启动同步补建，重启新版 admin 后重新登录以刷新菜单。阶段 2B 在此增加独立发布确认。

[模块中心页面](../../apps/web-antd/src/views/system/platform/module/index.vue)使用[目录查询封装](../../apps/web-antd/src/api/system/module-catalog.ts)和生成客户端，读取 `GET /admin-api/v1/platform/modules`。刷新读取最近一次后台快照，发现中心不可用时不沿用旧健康状态。启动 CRM 示例和配置工作负载凭据见同版本线 `base-server/docs/module-catalog.md`，不要向浏览器注入登记凭据。

## 阶段 2A：模块授权

**系统管理 → 模块授权** 使用[授权页面](../../apps/web-antd/src/views/system/module-authorization/index.vue)和[请求封装](../../apps/web-antd/src/api/system/module-authorization.ts)。默认组织平台管理员选择组织、候选版本及操作上限，目标组织的管理者维护角色、显式成员、有效期和委派。受托人只能在委派范围内管理。需要同时升级 user、admin 和前端生成客户端，重新登录后刷新菜单。

每次修改先请求服务端预览，确认时提交同一目标、修订号及动作。切换组织或版本丢弃旧表单和迟到的结果。独立模块角色不经过平台用户角色保存接口。候选版本不会产生业务菜单和可调用接口。管理资格、接口与测试详见同版本线 `base-server/docs/module-authorization.md`。

## 阶段 2B：本机受控发布与业务页面

本机试点使用单文件 ESM 容器的 `init/get` 和页面 `mount/unmount`，不要求宿主引入 React，不支持任意远程 URL 或多分包联邦插件清单。签发与启动步骤见 `base-server/docs/module-publication.md`。

- **平台治理 → 模块中心**：预检时验证服务端签名审核结果与同源入口摘要，不执行远程页面。确认激活、停用或回滚后重新加载菜单。组织开通和成员授权仍单独维护。
- `api/core/menu.ts`、`module-host/snapshot.ts` 校验当前用户、组织、已批准页面和操作快照。`views/_core/module/page.vue` 只根据本次授权路由读取 `/module-assets/<模块>/<模块版本>/remoteEntry.js`。静态请求不带凭据，摘要校验成功且授权有效才加载。SDK 的 `request` 只能提交本页已授权的公开操作，经 `/admin-api/v1/module-actions` 复核。
- 切换组织、退出或页面卸载时取消请求和旧挂载。页面聚焦、业务请求失败和每 30 秒复查授权；撤权回到内置页，脚本失败只提示重试。新发布页面可刷新菜单后进入。
- 在 `apps/web-antd` 运行 `node scripts/build-crm.mjs vue <空输出目录>` 或 `node scripts/build-crm.mjs react <空输出目录>` 独立构建。开发可把入口放到 `public/module-assets/crm/2.3.0`，不要提交制品、密钥或覆盖已发布文件。同一版本只能签发一个制品。

## 阶段 3：本机 CRM 安装与节点

默认组织有效 root 进入 **平台治理 → 模块中心 → 安装与节点**。[部署面板](../../apps/web-antd/src/views/system/platform/module/deployment.vue)经[管理客户端](../../apps/web-antd/src/api/system/module-deployment.ts)使用 `GET/POST /admin-api/v1/platform/module-deployments`。本地环境默认未启用托管，可预检，不可执行。后端配置与隔离验收见 `base-server/docs/module-deployment.md`。

- 选择候选版本、已有专用库或允许的自动建库模式；通知默认不勾选。预检只读，查看复用、补装、跳过、迁移摘要和阻断项。未配置节点、离线、暂停、混用外部进程或存在冲突时不能审批。安装完成后仍要单独发布，组织授权不变。
- 查看最近 20 条部署任务，在线节点状态定时刷新。暂停不影响已运行的容器；断联显示未知。失败后按原任务及批次重试。卸载前先停用，预检通过后只回收对应容器，不删库。切换组织时丢弃未确认的计划。
- 浏览器只访问平台，不接收部署凭据，不连接 Docker 或节点。当前为单个预配节点和数据源，暂无数据源自助管理、通用模块上传或生产双人审批。

## 后续管理能力（目标设计）

拟在 `web-antd` 平台治理中增加数据源管理和模块安装向导，详见同版本线 `base-server/docs/module-registration-and-deployment-design.md` 第 2.2 节。安装时按逻辑数据源选择已有库或在获准实例上自动建库，提交前展示环境、目标库、共库服务及迁移差异。按权限展示可选项，服务端复核；只显示凭据引用，不回显密码或连接串。部署任务区分建库、迁移、启动及激活结果，重试沿用原任务。

依赖预检见同一提案第 4.4 节。模块详情分别列出“依赖项”和“被谁使用”，区分业务模块与技术服务，展示具体操作、要求版本、实际版本和依赖路径。安装、升级、回滚或卸载前，分开展示阻断原因与可选功能降级；组织暂停和成员收权不受卸载检查限制。

安装向导按第 4.5 节展示服务端生成的计划，区分复用、补装、跳过和阻断项。可选依赖默认不勾选，修改选择后重新预检。管理员确认且审批通过后才可一键安装；计划失效时禁止沿用旧审批。执行页逐步展示结果与可重试项，安装成功不代表组织已开通。

部署方式见第 6.1 节。服务详情区分“外部启动”和“平台托管”，前者只展示运行信息，不提供容器启停或回收操作。首期托管方式为 Docker，任务页展示目标环境、执行器连接状态、实例健康和发布结果；执行器断联显示“状态未知”，不自动重建。浏览器只调用平台管理接口，不连接 Docker。

节点管理见第 6.2 节。首期每个环境只启用一个托管节点，安装计划显示目标节点，变更节点须重新审批。节点页分别展示 Agent 在线状态、最近心跳、是否接单、容器运行状态及业务实例健康。暂停接单不等于停止服务；退役前显示尚未处理的任务和实例。浏览器不直接连接 Agent。
