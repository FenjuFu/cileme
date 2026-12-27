# 辞了么 · Quit Yet?

**「明早九点要，今晚能不能再出三版？」** 把已经打好的「好」删掉，先让 Spark 帮你问清优先级。如果在工作中遇到霸凌、骚扰或伤病，也可以按工作地查资料、整理事实，起草一封正式的求助询问。

[在线体验](https://cileme.awesome-astron-workflow.dev/?lang=zh) · [下载 Android 测试版 APK](https://github.com/FenjuFu/cileme/releases/download/v0.3.1/cileme-0.3.1-arm64.apk) · [v0.3.1 发布说明](https://github.com/FenjuFu/cileme/releases/tag/v0.3.1) · [English README](README.en.md)

| 今日存活 | 上班模拟器 | 离职算账 | AI 职场嘴替 |
| :---: | :---: | :---: | :---: |
| ![签到和心情](docs/today.png) | ![选择如何应对](docs/story.png) | ![结算时薪与存款](docs/calc.png) | ![Spark 生成的回复](docs/reply.png) |

*网页版手机尺寸截图，使用示例输入。*

## 五个板块

- **存活签到**。选一个状态，看看签到连了几天，生成情绪周报。
- **上班模拟器**。在七天剧情里做选择，看班味、钝感力和存款如何变化。也可以练习四种真实职场情境的应对步骤。
- **离职算账**。输入月薪、工时和存款，估算实际时薪和离职后存款能撑几天。
- **AI 职场嘴替**。用高情商、阴阳怪气、发疯文学或辞职信起草回复，自己决定如何使用。
- **职场权益**。按工作地和议题找官方资源，复制事件记录模板，或用 Spark 起草一份求助询问。

情绪周报、剧情结局和离职结算单可保存为 1080 × 1440 PNG。右上角切换语言。中文版使用人民币，英文版使用美元并可填写月支出。切换语言保留签到记录。

## 职场权益指南

[打开权益指南](https://cileme.awesome-astron-workflow.dev/?lang=zh#rights) · [下载开源资料索引（JSON）](https://cileme.awesome-astron-workflow.dev/workplace-rights.json)

首批 44 条官方资料覆盖 11 个国家，以及 ILO、WHO 等国际组织和欧盟机构。按职场霸凌、职场性骚扰、工伤或职业病筛选。列表以外的地区可通过 ILO NATLEX 按工作地查询。

![网页版职场权益指南和 Android 下载入口](docs/rights.png)

中英文网页和 Android 都提供情境练习、事件记录模板及内置求助草稿。事件模板参考 [chronology 技能](https://github.com/anthropics/claude-for-legal/blob/main/litigation-legal/skills/chronology/SKILL.md)，逐条记录事实、信息来源和待核实的问题。在「我的经历」输入事实后，可以立即用本地模板整理，也能让网页 Spark 补充求助问题。网页只发送议题、语言及问题格式，经历留在当前页面并在本地加入草稿。Android 导入模型后可在手机上根据经历起草，官方链接在系统浏览器打开。新稿保留手写修改。

资料索引采用 MIT 许可，链接指向各发布机构的原文。补录请修改 [index.html](index.html) 中的 `rights-catalogue` 和地区列表，登记地区、议题、发布机构、中英文标题、官方链接和类型，并核对适用范围。

## Android 测试版 v0.3.1

1. 在 Android 10 或更高版本的 ARM64 手机上安装 [v0.3.1 APK](https://github.com/FenjuFu/cileme/releases/download/v0.3.1/cileme-0.3.1-arm64.apk)。新版沿用 v0.2.0 的发布签名，支持覆盖安装。五个板块和内置草稿可离线使用。
2. 需要端侧生成时，另行下载 [Spark-X2.6-4B-Q4_K_M.gguf](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF/resolve/fae6a00409d2eca299624e8690f8f15617c4552e/Spark-X2.6-4B-Q4_K_M.gguf)，文件约 3.54 GB。导入前另留约 4 GB 空间。
3. 在「嘴替」或「权益」点「导入 Spark GGUF」。应用校验 SHA-256，然后用 llama.cpp 在手机上生成。已有模型可继续使用，移除模型只删除应用内副本。

应用的 APK 不申请联网权限。设备需有足够的可用内存加载模型。构建和验证记录见 [Android 说明](android/README.md)。

## 运行方式与数据

| 入口 | 生成方式 | 数据 |
| --- | --- | --- |
| [在线版](https://cileme.awesome-astron-workflow.dev/?lang=zh) | 讯飞 MaaS · Spark-X2.6-4B，另有内置草稿 | 嘴替请求发送输入、风格和语言。权益请求发送议题编号、语言和输出格式 |
| Android ARM64 | 内置草稿，导入 GGUF 后可用端侧 Spark | 模型副本保存在应用私有目录，推理在手机上完成 |
| 下载后打开 `index.html` | 内置草稿 | 在当前浏览器离线运行 |

网页版嘴替可勾选「仅用本地语料」。签到存于当前设备，工资、存款和剧情选择留在当前页面。事件记录模板复制后由你在自己的设备上填写。

## 自行部署

```sh
git clone https://github.com/FenjuFu/cileme.git
cd cileme
npm run build
node --test api.test.mjs
```

构建输出为 `public/index.html` 和 `public/workplace-rights.json`。部署到 Vercel 时，在服务端配置 `ASTRON_MAAS_API_KEY`。本地可用 `npx vercel dev`。可选的 `ASTRON_MAAS_BASE_URL` 和 `ASTRON_MAAS_MODEL` 分别覆盖聊天接口地址与默认模型 `spark-x2.6-4b`。

- 嘴替请求示例 `{"mode":"eq","quote":"这个需求今晚能做完吗？","lang":"zh"}`
- 权益草稿请求示例 `{"mode":"rights","topic":"injury","lang":"zh"}`
- 两类请求均发送到 [POST /api/mouthpiece](api/mouthpiece.js)。同一实例每个 IP 每分钟最多 6 次。
- [Cloudflare Worker + Anthropic](worker/README.md) 可作为原有四种嘴替风格的备选部署方式。

## 许可

代码采用 [MIT](LICENSE)。Android 推理使用 [llama.cpp](https://github.com/ggml-org/llama.cpp)，模型遵循 [XHToken 模型仓库](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) 的许可条款。端侧设计参考了[黑匣子日记](https://github.com/Karl-XZ/blackbox-diary)。
