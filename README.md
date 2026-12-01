# dsh-process-kit-example

一个用 [dsh-process-kit](https://github.com/SHADOW-LI0327/dsh-process-kit) 从空仓做出来的电商示例。

后端只用 `node:http` 和 `node:sqlite`，前端是原生 HTML/CSS/ESM，没有运行时依赖，也没有构建步骤。仓库里除了能跑的应用，还留着需求、测试、UAT 和 Boost 过程文档，适合拿来对照流程看。

![商品列表](docs/images/README-01-list-390.png)

## 怎么跑

Node 要求：`^22.22.2 || >=24.15`。开发依赖只有 `jsdom`，用于前端结构测试，不进运行时。

```bash
npm ci
npm start          # http://127.0.0.1:3000

npm test           # 全量测试
npm run verify     # 本地 CI 镜像：audit + 两道门禁 + 全量测试
```

`npm start` 默认写 `data/shop.db`。换库或换端口：

```bash
DB_PATH=/tmp/shop.db PORT=3100 npm start
```

如果 3000 被别的项目占了，直接换端口；测试里默认端口那一档会被明确诊断跳过，其余端口配置仍会跑。

## 能试什么

1. 首页看 8 件商品，点商品名进详情。价格、库存、描述都能对上。
2. 加购物车，改件数。单件上限 8，到上限后继续点不会发请求；库存为 0 时不能加购。
3. 去结算，提交订单。这是假支付，下单即已支付，不产生扣款。
4. 订单详情里可以取消或完成。取消会回补库存；重复取消、已完成再取消会返回 409。
5. 注册、登录、退出。下单和订单页需要登录，别人的订单一律 404。
6. “我的”页可以导出自己的数据，也可以输密码删除账号。删除后用户、会话、购物车会消失，订单保留但不再关联到个人。

![订单列表](docs/images/README-10-orders-390.png)

## 数据与隐私

只存演示需要的东西：邮箱、口令的 scrypt 派生、购物车、订单、会话。日志不记口令、会话明文和 `cartId`。

导出、删除、保留期和备份边界的细节在 [docs/PRIVACY.md](docs/PRIVACY.md)。删除账号不会追溯清除已有备份，备份按 `BACKUP_RETENTION_DAYS` 自然过期。

## 代码在哪

```text
server/src/
  app.mjs       HTTP 路由、认证、限流、订单状态迁移
  store.mjs     SQL 读写与视图投影
  db.mjs        schema、迁移、种子
  http.mjs      错误词表、cookie、安全头
web/
  index.html    首帧
  src/          原生 ESM 页面与状态
test/
  packages/     FEAT-001 / FEAT-002 的测试
docs/
  process/      正常流程产物（FEAT-001/002）
  boost/        独立 Boost 轨道
  PRIVACY.md
deploy/         Dockerfile、compose、Caddy 示例
scripts/        门禁、备份、清理
```

## API

前缀统一是 `/api/v1`。错误响应固定 `{ code, message }`，金额单位是分。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/products` | 商品列表 |
| GET | `/products/:id` | 商品详情 |
| GET/POST/PATCH/DELETE | `/cart`、`/cart/items` | 购物车 |
| POST | `/orders` | 下单 |
| GET | `/orders`、`/orders/:no` | 订单列表 / 详情 |
| POST | `/orders/:no/cancel` | 取消并回补库存 |
| POST | `/orders/:no/complete` | 完成订单 |
| POST | `/auth/register`、`/auth/login`、`/auth/logout` | 账号 |
| GET | `/auth/export` | 导出本人数据 |
| POST | `/auth/delete` | 删除账号（需要口令） |
| GET | `/health` | 健康检查 |

订单状态是 `paid`、`completed`、`cancelled`。取消和完成只接受 `paid`，状态迁移用条件更新，和库存回补在同一个事务里。

## 测试和门禁

```text
npm test                 159 tests / 158 pass / 1 skip / 0 fail
security.test.mjs        13 / 13
routes.test.mjs          11 / 11
frontend.test.mjs        5 / 5
check-artifact-paths     exit 0
check-rules              191 ✓ / 0 ❌
npm audit                0 vulnerabilities
```

那 1 条 skip 是 AC-63 里“父目录不可写”的 vacuous 分支。它和“库可用”重合，没有独立判据，所以显式跳过，不计通过。

部署面测试会真跑 Docker。当前测试装置会钉 `DOCKER_CONTEXT=default`，避免误连远端；没有 Docker 或端口冲突时，用例会说明环境，而不是把环境问题算成产品失败。

## 部署

`deploy/` 里有单机 compose、Dockerfile、Caddy 反代示例和 `.env.example`。默认数据落在具名卷，容器根文件系统只读，健康检查走 `/health`。

```bash
cd deploy
docker compose up -d --build
```

备份和回滚步骤在 [docs/DEPLOY.md](docs/DEPLOY.md)。备份保留期默认 14 天，回滚脚本会按文档里的快照名执行。

## 流程和 Boost

正常流程产物在 [docs/process](docs/process/README.md)。FEAT-001 做了五块主功能，FEAT-002 补了持久化、账号和投产面；更早的步骤和 UAT 读数还在原来的 reports 和 journal 里。

Boost 是另一条独立轨道，不走 Gate，也不写 `docs/process`。这次从“能跑”继续往行业标准收，过程在 [docs/boost/industry-standard](docs/boost/industry-standard/FEATURES.md)，包括订单生命周期、账号隐私、可访问性和 CI/运维证据。交付边界和已知偏差看 [DELIVERY.md](docs/boost/industry-standard/DELIVERY.md)。

## 已知边界

- 支付、物流、商家后台都是假的或没做，不要拿它接真实交易。
- SQLite 单机可用，多实例共享库不在示例范围。
- CSP 保持 FEAT-002 冻结契约的原值，收紧需要先改契约。
- CSRF 目前用 Origin 同源校验加 `SameSite=Lax`，没有独立 token。
- GitHub Actions 还没在 Runner 实跑；`npm run verify` 是本机镜像。
- 完整键盘路径建议人工再走一遍，skip link 和对比度已有测试。

## 相关链接

- [dsh-process-kit](https://github.com/SHADOW-LI0327/dsh-process-kit)
- [流程总纲](docs/process/README.md)
- [项目适配](docs/process/PROJECT.md)
- [隐私说明](docs/PRIVACY.md)
- [Boost 功能切片](docs/boost/industry-standard/FEATURES.md)
