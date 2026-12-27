# 辞了么 · Quit Yet?

[English README](README.en.md) · [Try it in English](https://cileme.awesome-astron-workflow.dev/?lang=en)

右上角切换语言。中文版用人民币，英文版用美元并可填写月支出。切换时重新加载页面，保留签到记录，金额不做汇率换算。

**「明早九点要，今晚能不能再出三版？」**

在聊天框里打了个「好」，又删了。把这句话丢给辞了么，先看一眼「发疯文学」，笑完再切到「高情商」，问清楚明早到底要交哪一版。

[在线体验](https://cileme.awesome-astron-workflow.dev/?lang=zh) · [Android 测试版](https://github.com/FenjuFu/cileme/releases/tag/v0.2.0) · [端侧模型](#在手机上运行-spark) · [自行部署](#自行部署)

| 今日存活 | 上班模拟器 | 离职算账 | AI 职场嘴替 |
| :---: | :---: | :---: | :---: |
| ![签到和心情](docs/today.png) | ![选择如何应对](docs/story.png) | ![结算时薪与存款](docs/calc.png) | ![Spark 生成的回复](docs/reply.png) |

*网页版手机尺寸截图，使用示例输入。*

## 今天想怎么过

- **签到**　挑一个今天的状态，看看连续多少天没跑路，生成一张情绪周报。
- **玩一局**　在职场事件里做选择。班味、钝感力和存款会跟着变，试试看能不能打出隐藏结局。
- **算一笔账**　填入月薪、工龄、工时和存款，看看实际时薪和存款能撑几天。结算单里的 N+1 是简化估算。
- **找个嘴替**　高情商、阴阳怪气、发疯文学、辞职信，选一种口吻生成草稿。可以换一句、复制，再决定发不发。

情绪周报、剧情结局和结算单都能存成 1080 × 1440 的 PNG。分享结算单前记得检查金额。

## 选一种运行方式

| 入口 | 嘴替如何生成 | 数据去向 |
| --- | --- | --- |
| [在线版](https://cileme.awesome-astron-workflow.dev/?lang=zh) | 讯飞 MaaS · Spark-X2.6-4B | 点击风格或换一句时发送输入、风格和语言。勾选「仅用本地语料」可关闭云端生成 |
| Android ARM64 | 导入 GGUF 后使用 llama.cpp 在手机上推理 | APK 不申请联网权限，模型副本保存在应用私有目录 |
| 双击下载的 `index.html` | 内置语料，离线可用 | 全程在浏览器内运行 |

签到写入当前浏览器或应用的本地存储。工资、存款和剧情选择留在当前页面。模型不可用时，回复标签会标明本地语料。清除应用或站点数据会重置记录。

## 职场权益指南

[打开权益指南](https://cileme.awesome-astron-workflow.dev/?lang=zh#rights) · [下载公开资料索引（JSON）](https://cileme.awesome-astron-workflow.dev/workplace-rights.json)

按工作地查职场霸凌、职场性骚扰、工伤、职业病的官方指南与求助入口。首批收录 11 个国家的资料以及国际组织和欧盟机构的参考资料。其他国家可从 ILO NATLEX 按国家和议题继续查询。

网站提供情境练习、可复制的事件记录模板和本地求助草稿。事件模板参考 [chronology 技能](https://github.com/anthropics/claude-for-legal/blob/main/litigation-legal/skills/chronology/SKILL.md) 的来源记录方式，逐条记录事实、信息来源和待核实的问题。点击 Spark-X2.6-4B 起草只发送议题编号和语言。用自己的副本填写详情，提交前向所在地机构确认流程和时限。

资料索引随项目以 MIT 许可开源，链接指向各发布机构的原文。补录时修改 [index.html](index.html) 中的 `rights-catalogue` 和地区列表，按地区、议题、发布机构、中英文标题、官方链接与资源类型登记，核对适用范围和链接后提交 PR。

## 在手机上运行 Spark

1. 在 Android 10 及以上的 64 位 ARM 手机上安装 [测试版 APK](https://github.com/FenjuFu/cileme/releases/download/v0.2.0/cileme-0.2.0-arm64.apk)。安装后即可使用四个模块。
2. 需要端侧生成时，另行下载 [Spark-X2.6-4B-Q4_K_M.gguf](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF/resolve/fae6a00409d2eca299624e8690f8f15617c4552e/Spark-X2.6-4B-Q4_K_M.gguf)。文件约 3.54 GB，导入前另留 4 GB 空间。
3. 在「嘴替」点「导入 Spark GGUF」，选中文件，等待校验。生成结果带有「端侧 Spark」标记。移除模型只删除应用内副本。

当前版本按 SHA-256 校验指定权重。设备需要足够的可用内存加载模型，速度取决于手机。已在 Windows 上验证 GGUF 推理，Android 真机运行待测。详见 [Android 构建与验证](android/README.md)。

## 自行部署

```sh
git clone https://github.com/FenjuFu/cileme.git
cd cileme
npm run build
```

静态页面生成到 `public/index.html`。要运行在线嘴替，在 Vercel 导入仓库，选择 Other，在服务端设置 `ASTRON_MAAS_API_KEY` 后部署。也可以在配置本地环境变量后运行 `npx vercel dev`。

- [服务端函数](api/mouthpiece.js) 接收 `POST /api/mouthpiece`，例如 `{"quote":"这个需求今晚能做完吗？","mode":"eq"}`。口吻可选 `eq`、`yy`、`mad`、`letter`，输入上限 500 字符，辞职信允许留空。
- 与 [Awesome Astron Workflow 的聊天页](https://www.awesome-astron-workflow.dev/chat) 一样，服务端通过 Bearer 认证请求 MaaS。可用 `ASTRON_MAAS_BASE_URL` 覆盖完整聊天接口地址，`ASTRON_MAAS_MODEL` 覆盖默认的 `spark-x2.6-4b`。密钥只放服务端。
- 函数按实例限流，每分钟每个 IP 最多 6 次、每实例最多 40 次。多实例的总用量需在供应商侧设置预算或配额。
- 另保留 [Cloudflare Worker + Anthropic 部署方式](worker/README.md)，两种后端共用[四种风格提示词](worker/src/prompts.mjs)。

## 许可

代码采用 [MIT](LICENSE)。Android 推理使用 [llama.cpp](https://github.com/ggml-org/llama.cpp)，模型遵循 [XHToken 模型仓库](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) 的许可条款。端侧设计参考了[黑匣子日记](https://github.com/Karl-XZ/blackbox-diary)。
