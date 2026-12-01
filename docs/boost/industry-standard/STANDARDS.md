# Standards Map

> **As of 2026-11-30**；状态以 `docs/boost/industry-standard/EVIDENCE.md` 的命令与读数为准，不把 Boost 文档当作认证。

> 按优先级从高到低；冲突时高优先级覆盖低优先级。做不到的写偏差与理由。
> 状态：`pending` / `in-progress` / `green` / `n/a` / `deviation`。

| 类别 | 适用标准 / 依据 | 状态 | 证据 / 偏差 |
| --- | --- | --- | --- |
| 法律 / 合规 / 隐私 | PIPL 最小必要：只收邮箱/口令；口令只存 scrypt 派生；日志不落口令、会话、cartId；不采集额外个人信息 | green | 导出 / 删除 / 保留期与备份边界已写入 docs/PRIVACY.md；删除口令二次确认、订单去身份 |
| 安全 | OWASP ASVS L1 子集：认证、会话、访问控制、输入校验、错误处理、安全头、限流、依赖漏洞 | green | 安全测试 13/13；账号级登录失败退避；scrypt 提升到 N=2^16（OWASP 基线）；已补 Permissions-Policy / COOP / CORP；HSTS 仅 HTTPS 档；CSP 保持冻结契约（收紧需勘误，未做）；`npm audit` 0；CSRF 已加 Origin 同源校验（有 Origin 的写请求才拦）+ 严格 JSON MIME；SameSite=Lax 保留；无 Origin 的 CLI 不拦，token 方案未做（记为偏差） |
| 行业 / 领域 | 电商正确性：金额整数分、库存不超卖、下单事务、订单归属、分页边界 | green | FEAT-001/002 既有测试覆盖 + 订单生命周期（取消回补/完成/409）；全量 157 pass |
| 可访问性 | WCAG 2.2 AA 可核验子集：键盘、焦点可见、语义结构、表单标签、对比度、状态播报 | green | skip link（浏览器实测不触发路由、焦点落到 #view）/ focus-visible / aria-current / search landmark / live region；对比度测试 5/5；完整键盘路径仍建议人工复核 |
| 性能 / 可靠性 | 首屏与 API 可测基线；健康检查；优雅停机；备份恢复；无内存无界增长 | green | 性能冒烟 p95 ≤200ms（`/` / `/api/v1/products` 各 20 次）；基线 `/` p50 0.8ms / p95 1.7ms；健康/停机/备份测试通过 |
| 项目架构 / 契约 | 零运行时依赖、`/api/v1`、`{code,message}`、`HOST/PORT/DB_PATH`、只读根 + 具名卷 | green | 现有契约测试与部署文件；未改 API/schema |
| 通用工程常识 | 可重复测试、无 flaky 环境依赖、依赖审计、CI、文档、回滚 | green | `npm ci && npm test` 159/158/1/0；audit 0；`npm run verify` 本地 CI 镜像四步 exit 0；GitHub Runner 未实跑（偏差） |

## 结论

尚未全绿。已完成“可重复验证 + 安全头 + a11y 结构 + 依赖卫生”第一批；剩余：CSRF token 方案、对比度与键盘路径、CI 复跑、文档索引、最终评审。
