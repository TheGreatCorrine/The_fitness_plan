# 小张养成计划 · S1 白手起家

正式账号已支持打卡、发币、永久装备、换装、成就、游戏邮件与现实兑奖。角色、余额和权限由 Supabase 管理，接入方法见 [双账户配置](supabase/README.md)。

## 开发与验证
使用 Node 24，依次运行 npm ci、npm test、npm run dev。访问 localhost:3000。npm run build 验证生产构建，npm start 运行服务端。
- app/login、app/room 和 app/sponsor 提供正式登录及角色页面，app/style.css 定义桌面与手机布局。
- lib/rules.ts 保存 S1 基线与整数结算。tests/rules.test.ts 校验五种装备组合满勤周收入。
- public/art/ 存放房间、人物和独立装备。人物与可穿戴图层共享画布，按基底、下装、鞋、上衣、眼镜顺序叠加。房间和图标用概念稿细节拼接，衣服与配饰为临时图层。真人参考和正式透明立绘待提供。
