# Camp SWT DIY 独立站

纯公益免费。J-1 Camp Counselor + SWT DIY：找营地/岗位、赞助商 DIY 分类、一键联系、智能匹配、申请管理、工具箱。账号独立存储，与其他项目分开。

## 结构
- `index.html` — GitHub Pages 静态单页应用
- `server/worker.js` — Cloudflare Worker 后端
- `server/schema.sql` — D1 建表
- `server/wrangler.toml` — Worker 配置（name=camp-swt-api）

## 部署
1. GitHub 新建公开仓库，上传 `index.html` 到 main 根目录，Settings → Pages 开启（main / root）。
2. Cloudflare 建 D1 数据库 `camp-swt-db`，执行 `server/schema.sql`，把 database_id 填进 `server/wrangler.toml`。
3. 建 Worker `camp-swt-api`，代码用 `server/worker.js`，绑定 D1（变量名 DB）。
4. Worker 环境变量（加密）：`JWT_SECRET`（随机长字符串）、`MAILJET_API_KEY`、`MAILJET_SECRET_KEY`、`MAIL_FROM`（发件邮箱）。
   - Mailjet 未审核通过前，注册/找回发码会明确提示审核中，已有账号登录不受影响。
5. 把 `index.html` 顶部 `API_BASE` 改成 Worker 地址（如 `https://camp-swt-api.<子域名>.workers.dev` 或绑自定义域名）。
6. 管理员：用户名 `world.su`、`sushuai2004` 注册登录后自动管理员面板；普通用户看不到入口。

## 每日更新
每天查营地/岗位/赞助商 DIY 政策与费用，有变化才更新数据（管理员面板改 JSON 或改 index.html 默认数据后重新上传），并标注日期。

## 注意
- 本站不冒充 sponsor，不承诺下签或 placed；费用和政策以 sponsor/营地官网为准。
- 营地示例数据明确标注「示例」，已核实标 ✅。
