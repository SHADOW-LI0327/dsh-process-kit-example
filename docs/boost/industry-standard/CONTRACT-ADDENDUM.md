# Boost Contract Addendum — 订单生命周期 / 账号隐私

本文件是 Boost 轨道对 `FEAT-002` 冻结契约的**新增面**，不修改 `docs/process/contracts/FEAT-002.md` 的历史条款。

## 订单状态

`orders.status` 新增：

- `completed`：用户确认完成；
- `cancelled`：用户取消，库存回补。

原 `paid` 语义不变。`FEAT-002` 的「全部 / 已支付 / 已完成」三档筛选保持不变；`cancelled` 订单出现在「全部」，不新增第四档（避免改冻结的 AC-61）。

## 新端点

```text
POST /api/v1/orders/:orderNo/cancel    paid → cancelled，回补库存
POST /api/v1/orders/:orderNo/complete  paid → completed
GET  /api/v1/auth/export               导出本人账号与订单
POST /api/v1/auth/delete               口令确认后删除账号，订单去身份
```

## 错误码

新增 `ORDER_STATE_CONFLICT: 409`：订单当前状态不支持该操作（重复取消、已完成再取消、并发状态迁移失败）。

`FEAT-002` 原「15 码封闭词表」仍指其自身契约；Boost 新增面以本 addendum + `ERROR_CODES` 16 码为准。若要把 Boost 并入正式流程，必须由 pm 升版契约，而不是只改测试。

## 账号删除语义

- 删除用户 / 会话 / 购物车；
- 订单保留，`orders.user_id` 置空；
- 已有备份按 `BACKUP_RETENTION_DAYS` 自然过期，不追溯删除。

## 安全边界

- 写端点要求 Origin 同源（有 Origin 时）+ `POST/PATCH/PUT` 的 JSON MIME；
- 登录失败退避只在失败路径触发，正确口令不被锁死；
- 账号级失败计数有界清扫。
