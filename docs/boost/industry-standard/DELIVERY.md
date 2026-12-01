# Delivery

## 状态

Boost `industry-standard` 的**功能与标准清单已完成**（F1-F5 20/20，Standards 7/7），
剩余是人审 / 合并 / 部署等外部动作，以及明确记录的偏差。

## 交付内容

- **订单生命周期**：已支付 → 已完成 / 已取消；取消回补库存，条件状态迁移，重复/非法状态 409；
- **账号隐私**：数据导出；口令二次确认删除账号；用户/会话/购物车删除，订单去身份；保留期与备份边界文档；
- **安全**：严格 JSON MIME、Origin CSRF 防线、CORS/OPTIONS/cookie 不变量、HSTS 仅 HTTPS 档、scrypt N=2^16、账号登录失败退避、`npm audit` 0；
- **可访问性**：skip link（浏览器实测）、focus-visible、aria-current、search landmark、live region、对比度测试；
- **测试**：可重复基线，Docker context 钉 default，AC-25 只跳过默认端口档；
- **运维**：本地 CI 镜像 `npm run verify`；备份/恢复/回滚测试；CI 增加 audit 步骤；
- **文档**：README、PRIVACY.md、Boost 七件套与证据。

## 验证记录

```text
npm ci && npm test        159 / 158 pass / 1 skip / 0 fail
npm run verify            audit + gates + full test: 4/4 exit 0
security.test.mjs         13 / 13 pass
routes.test.mjs           11 / 11 pass（订单生命周期 API + UI）
auth.test.mjs             includes export/delete + login throttle
frontend.test.mjs         5 / 5 pass（结构 + 对比度）
check-artifact-paths      exit 0
check-rules              191 ✓ / 0 ❌
npm audit                 0 vulnerabilities
```

## 已知偏差

- CSP 收紧（去 `unsafe-inline`）需要先改冻结契约，当前保持契约原值；
- CSRF 使用 Origin 同源校验 + SameSite=Lax，没有独立 CSRF token；
- GitHub Actions 尚未在 Runner 实跑，`npm run verify` 是本地镜像；
- 1 条 skip 是 AC-63 的 vacuous 分支（父目录不可写，与库可用重合）；
- 完整键盘路径建议人工再走查一次（skip link 已浏览器实测）；
- 订单历史去身份后不再关联账号，这是有意的保留策略，不是可恢复删除；
- Boost 新增 API/状态/错误码见 `CONTRACT-ADDENDUM.md`，未改写 FEAT-002 冻结契约。

## 回滚

本批改动涉及：

- `server/src/app.mjs` / `store.mjs` / `http.mjs`；
- `web/src/api.mjs` / `components.mjs` / `pages/*` / `styles.css` / `index.html`；
- `test/**`、`package.json` / lockfile、README、docs。

无 schema 迁移；恢复上一版文件即可回滚。账号删除是不可逆的产品行为，回滚代码不会恢复已删除数据。

## 人需要做的

- [ ] 评审最终 diff；
- [ ] 决定 CSP 契约勘误 / CSRF token 是否另开一批；
- [ ] 在 GitHub Runner 实跑 CI；
- [ ] 合并（Boost 不自动 commit/push）；
- [ ] 部署/发布由人执行。
