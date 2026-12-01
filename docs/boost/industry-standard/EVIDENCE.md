# Evidence

> **As of 2026-11-30**，以当前 `package-lock.json` 与工作区为准；这是 Boost 交付证据，不是认证/担保。Boost 不产生 journal 或 Gate，发布前仍需人评审与合并。

## 测试

- [x] `npm ci && npm test`：159 tests / 158 pass / 1 skip / 0 fail（本机，2026-11-30）
- [x] `node --test test/packages/FEAT-002/deploy.test.mjs test/packages/FEAT-002/ops.test.mjs`：19 tests / 18 pass / 1 skip / 0 fail
- [x] `node --test test/packages/FEAT-002/routes.test.mjs`：11/11 pass（含订单生命周期）
- [x] `node --test test/packages/FEAT-002/auth.test.mjs`：含账号导出/删除、账号级登录失败退避
- [x] `node --test test/packages/FEAT-002/security.test.mjs`：13/13 pass（含安全头 + CSRF Origin + 严格 JSON MIME + CORS/cookie 不变量）
- [x] `node --test test/packages/FEAT-001/frontend.test.mjs`：5/5 pass（含 a11y 结构 + 对比度）
- [x] 浏览器实测 skip link：hash 保持为空、`#view` 内容未被换成 404、`document.activeElement.id === "view"`
- [x] `npm audit`：0 vulnerabilities（jsdom 31 / undici 更新后）
- [x] `npm run verify`：本地 CI 镜像四步（audit / 落点 / 台账 / 全量测试）全部 exit 0；GitHub Runner 尚未实跑
- [x] scrypt 提升到 N=2^16 / r=8 / p=1（OWASP 基线；全量测试仍 159/158/1）
- [x] `check-artifact-paths`：exit 0（8 个未跟踪 Boost/隐私文件全部放行）
- [x] `check-rules`：exit 0（191 ✓ / 0 ❌）

## 评审

- [x] 代码评审（adversarial code review；P0/P1 已修）
- [x] 安全 / 隐私评审（adversarial security review；无 P0/P1，P2 已逐项处理或记录）
- [x] 逻辑 / 规则评审（adversarial logic review；P1 已修：退避竞态/锁死/清扫、Origin+JSON、契约 addendum）

- [x] UI / 可访问性（对比度 5/5、skip link 浏览器实测；完整键盘路径仍建议人工复核）

## 硬化

- [x] 安全响应头：Permissions-Policy / COOP / CORP；HSTS 仅在 HTTPS 档（COOKIE_SECURE=1）下发；CSP 保持冻结契约原值（收紧需契约勘误，未做）
- [x] 可访问性结构：skip link / focus-visible / aria-current / role=search / aria-live
- [x] 依赖审计 0
- [x] 测试装置：DOCKER_CONFIG 不再指向不存在目录；端口 3000 占用显式 skip
- [x] CI 增加 `npm audit --audit-level=high`（尚未在 GitHub Runner 实跑）
- [x] 性能冒烟：`/` 与 `/api/v1/products` 各 20 次，p95 ≤ 200ms（本机）
- [ ] GitHub Runner 实跑

## 性能基线

本机 `PORT=3101` 直连，20 次 curl：

```text
/                  min 0.6ms  p50 0.8ms  p95 1.7ms  max 9.9ms
/api/v1/products   min 0.5ms  p50 0.6ms  p95 0.7ms  max 1.3ms
```

这是“可重复测量方法 + 当前读数”，不是生产容量承诺。

## 已知偏差

- CSRF token 方案未实现；已加 Origin 同源校验 + SameSite=Lax，作为 L1 缓解，需安全评审确认是否足够；
- 1 条 skip 是 AC-63 的 vacuous 分支（父目录不可写，与库可用重合）；AC-25 默认端口占用时只跳过 ①，②③ 仍执行，不作为跳过；
- 对比度、完整键盘路径未做工具/人工全量核验。
