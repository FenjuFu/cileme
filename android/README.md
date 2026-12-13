# 辞了么 Android 测试版

Android 10+，arm64-v8a。原生 Activity 和 WebView 加载 APK 内的 index.html。系统文件选择器只授予所选文件的读取权限。应用不申请 INTERNET，不包含云端密钥。导入时校验完整权重，推理通过 JNI 调用 llama.cpp CPU 后端，每次请求结束释放模型。导出的海报写入系统相册。

## Windows 构建

安装 JDK 17、Git、Android SDK Platform 35、Build Tools 36.0.0、NDK 27.3.13750724、CMake 3.22.1，设置 ANDROID_HOME，确保 java、javac、jar、keytool 在 PATH 中。在仓库根目录执行：

```powershell
powershell -ExecutionPolicy Bypass -File android/build.ps1
```

脚本拉取 [固定版本的 llama.cpp](https://github.com/ggml-org/llama.cpp/tree/e68935ee8bf472222daf5508688dc2f6d059138f)，编译 ARM64 共享库并生成 dist/cileme-0.2.0-arm64.apk。首次构建会生成本机签名文件 .local/cileme.jks 和 .local/signing-password，请妥善备份和保护。更新已安装版本需要同一签名。

## 测试步骤

1. 安装 APK，开启飞行模式。完成签到，重启应用检查记录，玩一局并保存一张海报。
2. 打开嘴替，确认默认使用语料。尝试导入错误文件，确认被拒绝。
3. 导入 [官方 Q4_K_M](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF/blob/fae6a00409d2eca299624e8690f8f15617c4552e/Spark-X2.6-4B-Q4_K_M.gguf)，共 3,543,441,312 字节。SHA-256 为 `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9`。
4. 试用四种风格，确认标签显示端侧 Spark，检查复制、换一句和移除模型后的语料回退。

已在 Windows 使用 llama.cpp b12839 和同一 GGUF 完成 CPU 生成。以上手机测试待在 ARM64 真机执行。
