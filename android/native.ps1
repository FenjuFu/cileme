$ErrorActionPreference = 'Stop'
Set-Location "$PSScriptRoot/.."
$cm = "$env:ANDROID_HOME/cmake/3.22.1/bin"
$rev = 'e68935ee8bf472222daf5508688dc2f6d059138f'
if (!(Test-Path .local/llama/.git)) {
    git init .local/llama
    git -C .local/llama fetch --depth 1 https://github.com/ggml-org/llama.cpp $rev
    git -C .local/llama checkout --detach FETCH_HEAD
}
if ((git -C .local/llama rev-parse HEAD) -ne $rev) { throw "Check llama.cpp revision" }
& "$cm/cmake.exe" -S android -B .local/native -G Ninja "-DCMAKE_MAKE_PROGRAM=$cm/ninja.exe" "-DCMAKE_TOOLCHAIN_FILE=$env:ANDROID_HOME/ndk/27.3.13750724/build/cmake/android.toolchain.cmake" -DANDROID_ABI=arm64-v8a -DANDROID_PLATFORM=android-29 -DANDROID_STL=c++_static -DCMAKE_BUILD_TYPE=Release
if ($LASTEXITCODE) { throw "CMake configuration failed" }
& "$cm/cmake.exe" --build .local/native --target cileme -j 6
if ($LASTEXITCODE) { throw "Native build failed" }
