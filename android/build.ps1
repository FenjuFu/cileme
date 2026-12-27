$ErrorActionPreference = "Stop"
Set-Location "$PSScriptRoot/.."
& "$PSScriptRoot/native.ps1"
$bt = "$env:ANDROID_HOME/build-tools/36.0.0"
$platform = "$env:ANDROID_HOME/platforms/android-35/android.jar"
$llvm = "$env:ANDROID_HOME/ndk/27.3.13750724/toolchains/llvm/prebuilt/windows-x86_64/bin"
function Invoke-BuildTool($exe) {
    & $exe @args
    if ($LASTEXITCODE) { throw "$exe failed ($LASTEXITCODE)" }
}
$dir = ".local/apk-" + [guid]::NewGuid().ToString("N")
New-Item -ItemType Directory -Force "$dir/assets","$dir/classes","$dir/lib/arm64-v8a",dist | Out-Null
Copy-Item index.html "$dir/assets/"
Copy-Item .local/llama/LICENSE "$dir/assets/llama-license.txt"
Invoke-BuildTool "$llvm/llvm-strip.exe" -o "$dir/lib/arm64-v8a/libcileme.so" .local/native/libcileme.so
Invoke-BuildTool javac -encoding UTF-8 --release 8 -classpath $platform -d "$dir/classes" android/Main.java
Invoke-BuildTool jar cf "$dir/app.jar" -C "$dir/classes" .
Invoke-BuildTool "$bt/d8.bat" --min-api 29 --lib $platform --output $dir "$dir/app.jar"
Invoke-BuildTool "$bt/aapt.exe" package -f -M android/AndroidManifest.xml -S android/res -I $platform -A "$dir/assets" -F "$dir/base.apk"
Invoke-BuildTool jar uf "$dir/base.apk" -C $dir classes.dex -C $dir lib
Invoke-BuildTool "$bt/zipalign.exe" -f -P 16 4 "$dir/base.apk" "$dir/aligned.apk"
$key = ".local/cileme.jks"
$pass = ".local/signing-password"
if (!(Test-Path $key)) {
    if (!(Test-Path $pass)) {
        [IO.File]::WriteAllText((Join-Path $PWD $pass),[guid]::NewGuid().ToString("N"))
    }
    Invoke-BuildTool keytool -genkeypair -alias cileme -keystore $key "-storepass:file" $pass "-keypass:file" $pass -keyalg RSA -keysize 3072 -validity 10000 -dname CN=Cileme
}
[xml]$manifest = Get-Content -Raw -Encoding UTF8 android/AndroidManifest.xml
$version = $manifest.DocumentElement.GetAttribute("versionName","http://schemas.android.com/apk/res/android")
$apk = "dist/cileme-$version-arm64.apk"
Invoke-BuildTool "$bt/apksigner.bat" sign --ks $key --ks-pass "file:$pass" --out $apk "$dir/aligned.apk"
Invoke-BuildTool "$bt/apksigner.bat" verify --verbose $apk
Invoke-BuildTool "$bt/aapt.exe" dump permissions $apk
Get-FileHash $apk | Format-List
