# 辞了么 Android 测试版

[下载 v0.4.0 APK](https://github.com/FenjuFu/cileme/releases/download/v0.4.0/cileme-0.4.0-arm64.apk) · [发布说明](https://github.com/FenjuFu/cileme/releases/tag/v0.4.0)

支持 Android 10 及以上的 ARM64 手机。五个板块、中英文资料索引、应对练习、可复制的事件记录模板和内置求助草稿随 APK 提供。点开官方资料时使用系统浏览器。

网页与 Android 共用 `index.html`。更新界面和交互时，两端一起验证。应用通过 WebView 加载随包的页面，不申请联网权限。导入模型时校验完整权重，将副本留在应用私有目录。应用通过 JNI 调用 llama.cpp CPU 后端，每次请求结束释放模型。海报可保存到系统相册。

## Windows 构建

安装 JDK 17、Git、Android SDK Platform 35、Build Tools 36.0.0、NDK 27.3.13750724、CMake 3.22.1，设置 `ANDROID_HOME`，确保 `java`、`javac`、`jar`、`keytool` 在 PATH 中。在仓库根目录执行以下命令。

```powershell
powershell -ExecutionPolicy Bypass -File android/build.ps1
```

脚本使用[固定版本的 llama.cpp](https://github.com/ggml-org/llama.cpp/tree/e68935ee8bf472222daf5508688dc2f6d059138f)，生成 `dist/cileme-0.4.0-arm64.apk`。首次自行构建会生成本机签名文件 `.local/cileme.jks` 和 `.local/signing-password`。发布升级包时使用现有发布证书。

## 验证步骤

1. 在已装 v0.2.0 的 ARM64 手机覆盖安装，检查语言、签到记录和已导入模型。打开飞行模式，检查签到、剧情、结算单及海报存图。
2. 打开「权益」，选择处境、地区，再尝试两条对话分支。记录两件事，检查日期排序、材料进度、复制，以及是否按选择保存在此设备。开启网络后点击一条官方来源，确认在系统浏览器打开。
3. 先选择对方和希望获得的帮助，在「我的经历」补充内容或加入时间线，用本地模板整理，确认页面定位到可编辑草稿或保留手写内容的新草稿，再复制。留空时也可生成通用模板。切换议题后返回，确认输入和修改保留。导入 [官方 Spark-X2.6-4B-Q4_K_M.gguf](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF/blob/fae6a00409d2eca299624e8690f8f15617c4552e/Spark-X2.6-4B-Q4_K_M.gguf)。权重共 3,543,441,312 字节，SHA-256 为 `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9`。
4. 分别在「嘴替」和「权益」生成草稿。权益输出应显示「端侧 Spark-X2.6-4B」标记；移除模型后仍可复制内置草稿。

v0.4.0 的 ARM64 APK 已构建并核验签名。v0.2.0 与 v0.4.0 使用同一发布证书。四类权益提示词已使用同一 GGUF 在 Windows 的 llama.cpp CPU 后端验证。手机真机的覆盖安装和端侧推理待测。
