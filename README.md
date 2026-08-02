# Codex Retro QQ Skin

一套面向 Windows Codex 桌面端的复古 QQ 风皮肤：蓝色双层标题栏、经典工具条、固定浅色工作区、QQ 在线资料卡、三栏任务页面和 Codex 机器人伙伴。

本项目只在用户目录中安装运行时，通过本机回环地址上的 Chrome DevTools Protocol（CDP）为官方 Codex 窗口注入样式。它不会修改 Codex 的 `app.asar`、Microsoft Store 安装目录、代码签名、API Key 或 Base URL。

> 本项目不是 OpenAI、腾讯或 QQ 的官方产品。安装前请阅读[安全边界与实现原理](#安全边界与实现原理)。

## 界面预览

![Codex Retro QQ Skin 固定浅色三栏界面](docs/images/retro-qq-skin-light.png)

截图中的用户名、路径、项目和任务内容均已脱敏。

## 功能亮点

- 复古蓝色标题栏、企鹅图标、经典工具条和窗口边框。
- 固定浅色蓝白工作区，不跟随系统深色模式切换。
- 左侧项目列表、中间任务对话、右侧环境信息与机器人伙伴组成三栏布局。
- 工具调用、文件编辑和子代理状态使用紧凑浅色卡片；代码、终端和 diff 保持深色技术面板。
- 窄窗口自动让出右侧伙伴区域，避免遮挡任务内容。
- 托盘支持重新应用、暂停、换背景、保存和切换主题。
- 提供启动、验证、恢复和快捷方式清理脚本。
- 兼容 Codex 当前稳定页面标记及旧版页面结构。

## 三步快速开始

打开 PowerShell，进入仓库根目录，然后执行：

```powershell
# 1. 完全退出 Codex 和 Codex Retro QQ Skin 托盘后安装
powershell -NoProfile -ExecutionPolicy RemoteSigned -File ".\Install Codex Retro QQ Skin.ps1"

# 2. 使用桌面快捷方式启动，或从仓库手动启动
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File ".\Start Codex Retro QQ Skin.ps1" `
  -PromptRestart

# 3. 验证当前皮肤会话
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File ".\Verify Codex Retro QQ Skin.ps1"
```

安装脚本不会静默关闭或自动启动 Codex。安装成功后，双击桌面的 **Codex Retro QQ Skin** 快捷方式即可日常使用。

## 系统要求

- Windows 10 或 Windows 11。
- Microsoft Store 版 `OpenAI.Codex`，并且至少正常启动过一次。
- Windows PowerShell 5.1。
- Node.js 22 或更新版本。
- 安装时 Codex 和皮肤托盘必须完全退出。

当前仅识别已注册的 Microsoft Store `OpenAI.Codex` 包，不支持随意指定其他 `ChatGPT.exe` 或解包后的应用目录。

### 检查 Node.js

```powershell
node --version
```

如果输出低于 `v22`，安装会出现：

```text
Node.js 22 or newer is required
```

可以安装新版 Node.js，或者在当前 PowerShell 会话中指定 Codex 自带的 Node 22+：

```powershell
$node = Get-ChildItem "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node" `
  -Filter node.exe -Recurse -ErrorAction SilentlyContinue |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1

if (-not $node) {
  throw "没有找到 Codex 自带的 Node.js，请安装 Node.js 22 或更新版本。"
}

& $node.FullName --version
$env:CODEX_QQ_SKIN_NODE = $node.FullName
```

`CODEX_QQ_SKIN_NODE` 只对当前 PowerShell 会话生效。打开新终端后，需要重新设置，除非你自行把它配置为用户环境变量。

## 完整安装说明

### 1. 下载并进入项目

```powershell
git clone https://github.com/cherub0/codex-skin.git
Set-Location .\codex-skin
```

如果你已经下载 ZIP，解压后直接在该目录中打开 PowerShell 即可。

### 2. 完全退出相关程序

安装前请：

1. 保存 Codex 中未提交的输入。
2. 完全退出 Codex，而不是只关闭一个任务页面。
3. 在系统托盘中退出 **Codex Retro QQ Skin** 托盘程序（重新安装时必须退出）。

安装器检测到 Codex 正在运行时会停止并提示退出，不会自行强制关闭它。这样可以避免安装期间 `~/.codex/config.toml` 仍在变化。

### 3. 运行安装器

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File ".\Install Codex Retro QQ Skin.ps1"
```

使用自定义端口：

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File ".\Install Codex Retro QQ Skin.ps1" `
  -Port 9340
```

可用端口范围为 `1024`–`65535`，默认端口是 `9335`。安装时显式指定的端口会写入快捷方式。

不创建快捷方式：

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File ".\Install Codex Retro QQ Skin.ps1" `
  -NoShortcuts
```

### 4. 安装结果

运行时复制到：

```text
%LOCALAPPDATA%\CodexQQSkin\engine
```

默认创建：

- 桌面和开始菜单：**Codex Retro QQ Skin**
- 桌面和开始菜单：**Codex Retro QQ Skin - Tray**
- 桌面：**Codex Retro QQ Skin - Restore**

安装还会启动隐藏的托盘程序，但不会自动启动 Codex。首次启动请使用皮肤快捷方式。

### 安装更新版本

重新运行安装脚本即可原子更新运行时。更新前必须退出 Codex 和皮肤托盘；安装器会暂存新运行时、保留备份，并在文件验证通过后替换现有运行时。

## 日常使用

### 通过快捷方式启动

双击 **Codex Retro QQ Skin**。如果 Codex 已经以普通方式运行，快捷方式携带的 `-PromptRestart` 会询问是否重启；只有确认后才会关闭并重新打开 Codex。

如果当前窗口已经是验证通过的皮肤 CDP 会话，脚本会直接重新应用皮肤，不会为了重新应用而无条件重启。

### 从仓库启动

```powershell
.\Start Codex Retro QQ Skin.ps1 -PromptRestart
```

### 从已安装运行时启动

源代码目录被移动或删除后，仍可运行：

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File "$env:LOCALAPPDATA\CodexQQSkin\engine\scripts\start-qq-skin.ps1" `
  -PromptRestart
```

### 使用自定义端口

启动和验证必须使用相同端口：

```powershell
.\Start Codex Retro QQ Skin.ps1 -Port 9340 -PromptRestart
.\Verify Codex Retro QQ Skin.ps1 -Port 9340
```

如果启动时不传 `-Port`，脚本会优先复用已保存会话中的端口。

### 不弹确认并明确允许重启

仅在你已经保存输入并明确允许关闭现有 Codex 时使用：

```powershell
.\Start Codex Retro QQ Skin.ps1 -RestartExisting
```

`-RestartExisting` 是明确授权，可能关闭当前 Codex；日常使用建议保留 `-PromptRestart`。

### 命令参数速查

| 入口 | 参数 | 说明 |
| --- | --- | --- |
| `Install Codex Retro QQ Skin.ps1` | `-Port <1024-65535>` | 指定 CDP 端口。 |
|  | `-NoShortcuts` | 只安装运行时和基础主题，不创建或启动快捷方式/托盘。 |
| `Start Codex Retro QQ Skin.ps1` | `-Port <1024-65535>` | 指定或覆盖保存的端口。 |
|  | `-PromptRestart` | 需要关闭现有 Codex 时先弹出确认。 |
|  | `-RestartExisting` | 明确允许关闭现有 Codex，不弹确认。 |
|  | `-ProfilePath <目录>` | 使用指定的 Chromium 用户数据目录；主要用于隔离调试。 |
|  | `-ForegroundInjector` | 在当前终端前台运行注入器，便于开发诊断。 |
| `Verify Codex Retro QQ Skin.ps1` | `-Port <1024-65535>` | 验证指定端口；省略时优先读取保存状态。 |
|  | `-ScreenshotPath <文件>` | 验证成功后保存当前 Codex 页面截图。 |
| `Restore Codex Retro QQ Skin.ps1` | `-Port <1024-65535>` | 恢复指定端口的皮肤会话。 |
|  | `-RestoreBaseTheme` | 只恢复皮肤管理的基础外观设置。 |
|  | `-RecoverConfigBackup` | 恢复安装前的完整配置快照；不能与 `-RestoreBaseTheme` 同用。 |
|  | `-Uninstall` | 额外移除皮肤快捷方式。 |
|  | `-PromptRestart` | 关闭 Codex 前请求确认。 |
|  | `-ForceRestart` | 明确允许关闭 Codex，不弹确认。 |
|  | `-NoRelaunch` | 恢复完成后不重新打开 Codex。 |

`-RestartExisting` 和 `-ForceRestart` 都可能导致未保存输入丢失，仅用于已确认可以关闭 Codex 的场景。

## 托盘与主题

托盘菜单包含：

- **应用或重新应用**：取消暂停并启动/重新应用皮肤。
- **暂停皮肤 / 继续显示皮肤**：切换暂停标记，不删除主题。
- **更换背景图**：选择新的背景图片并立即写入当前主题。
- **保存当前主题**：保存当前背景和主题配置。
- **已保存主题**：切换到预置或自己保存的主题。
- **打开图片文件夹**：打开托管的主题图片目录。
- **完全恢复 Codex**：恢复官方外观并关闭当前皮肤 CDP 会话。
- **退出托盘**：只退出托盘程序，不等于恢复皮肤。

验证功能使用独立的验证脚本，托盘没有“验证”菜单。

### 固定浅色主题

当前版本使用固定浅色主题。重新安装会把已有活动主题的 `appearance` 迁移为 `light`，同时保留背景图和其他主题字段。更换背景、保存主题和切换主题也会继续使用浅色模式。

### 背景图片限制

- 格式：PNG、JPG、JPEG 或 WebP。
- 文件大小：不超过 16 MB。
- 尺寸：单边不超过 16384px，且总像素不超过 5000 万。
- 图片会复制到皮肤管理目录；原始图片无需长期保留在原位置。

## 验证安装

从仓库验证：

```powershell
.\Verify Codex Retro QQ Skin.ps1
```

从已安装运行时验证：

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File "$env:LOCALAPPDATA\CodexQQSkin\engine\scripts\verify-qq-skin.ps1"
```

验证并保存截图：

```powershell
.\Verify Codex Retro QQ Skin.ps1 `
  -ScreenshotPath ".\codex-retro-qq-skin.png"
```

成功时输出 JSON 中应包含：

```json
{
  "installed": true,
  "stylePresent": true,
  "chromePresent": true,
  "documentOverflow": { "x": false, "y": false },
  "pass": true
}
```

验证器还会确认端口属于已注册的 Codex 包、浏览器身份与保存状态一致，并且目标页面具有预期的 Codex 页面标记。

## 常见问题

### Node.js 22 or newer is required

原因：PATH 中的 `node.exe` 版本低于 22，例如 Node 20。

处理：

1. 运行 `node --version` 确认版本。
2. 安装 Node.js 22+，或者按[检查 Node.js](#检查-nodejs)设置 `CODEX_QQ_SKIN_NODE`。
3. 在同一个 PowerShell 会话中重新运行安装或启动命令。

### 安装后没有自动启动或重启

这是正常行为。安装脚本要求 Codex 事先退出，并且安装完成后不会自动启动 Codex。请双击 **Codex Retro QQ Skin** 快捷方式，或运行：

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File "$env:LOCALAPPDATA\CodexQQSkin\engine\scripts\start-qq-skin.ps1" `
  -PromptRestart
```

只有启动/恢复命令发现需要关闭正在运行的 Codex，且你传入 `-PromptRestart` 并确认时，才会执行关闭和重新打开。

仓库中的 `scripts\install-when-codex-exits.ps1` 是等待 Codex 退出后安装的内部辅助脚本，不是默认安装流程，也不会在普通安装失败后自动排队运行。

### 皮肤没有生效

按顺序检查：

1. 确认通过皮肤快捷方式或已安装的 `start-qq-skin.ps1` 启动，而不是直接打开普通 Codex。
2. 运行验证脚本。
3. 查看 `%LOCALAPPDATA%\CodexQQSkin\verify.log`。
4. 查看 `%LOCALAPPDATA%\CodexQQSkin\injector.log` 和 `injector-error.log`。
5. 完全退出 Codex 和皮肤托盘，再重新启动皮肤。

不要根据日志中的 PID 随意结束未知进程。脚本会通过 Microsoft Store 包身份、可执行文件路径、端口所有者和浏览器 ID 共同验证目标。

### The recorded Retro QQ Skin injector did not stop

这表示状态中记录的旧注入器没有在预期时间内停止，常见于旧 Codex 会话或托盘仍在运行。

1. 保存工作并完全退出 Codex。
2. 在系统托盘中退出 **Codex Retro QQ Skin**。
3. 重新运行启动或恢复命令。
4. 如果仍失败，保留 `state.json`、`injector-error.log` 和 `verify.log` 以便诊断。

不要手工结束无法确认身份的 PID。

### 端口已被占用

默认端口是 `9335`。如果它被其他未验证的程序占用，请选择 `1024`–`65535` 范围内的另一个端口，并在启动和验证中保持一致：

```powershell
.\Start Codex Retro QQ Skin.ps1 -Port 9340 -PromptRestart
.\Verify Codex Retro QQ Skin.ps1 -Port 9340
```

### 恢复失败或 Codex 配置仍在变化

1. 完全退出 Codex 和皮肤托盘。
2. 重新运行恢复命令。
3. 不要删除 `%LOCALAPPDATA%\CodexQQSkin`；其中的备份和日志用于安全恢复与诊断。
4. 如果同时安装了多个 Codex Store 版本，确保它们都已退出。

恢复器发现端口身份、保存路径或 Store 包身份无法验证时，会保留状态和配置，而不是冒险修改未知会话。

## 恢复官方外观

恢复皮肤管理的 Codex 浅色配置、停止记录的注入器并按需重新打开官方 Codex：

```powershell
.\Restore Codex Retro QQ Skin.ps1 -RestoreBaseTheme -PromptRestart
```

如果 Codex 正在运行，脚本会询问是否关闭；取消后不会修改状态或配置。

不重新打开 Codex：

```powershell
.\Restore Codex Retro QQ Skin.ps1 `
  -RestoreBaseTheme `
  -PromptRestart `
  -NoRelaunch
```

### 高级：恢复安装前的完整配置快照

```powershell
.\Restore Codex Retro QQ Skin.ps1 -RecoverConfigBackup -PromptRestart
```

`-RecoverConfigBackup` 会把当前配置另存为恢复备份，再恢复安装前的完整 `config.toml` 快照。它不能与 `-RestoreBaseTheme` 同时使用。通常优先使用 `-RestoreBaseTheme`，因为它只恢复皮肤管理的外观设置并保留其他当前配置。

## 移除快捷方式

恢复官方外观，并额外删除皮肤创建的桌面/开始菜单快捷方式：

```powershell
.\Restore Codex Retro QQ Skin.ps1 -RestoreBaseTheme -Uninstall -PromptRestart
```

当前 `-Uninstall` 只额外移除快捷方式。它不会删除 `%LOCALAPPDATA%\CodexQQSkin` 中的运行时、活动主题、已保存主题、日志和备份。保留这些数据有助于重新安装和故障恢复，也避免文档提供未经脚本保护的递归删除命令。

## 文件、日志与备份位置

```text
%LOCALAPPDATA%\CodexQQSkin\engine\             已安装运行时
%LOCALAPPDATA%\CodexQQSkin\active-theme\      当前活动主题
%LOCALAPPDATA%\CodexQQSkin\themes\            预置和已保存主题
%LOCALAPPDATA%\CodexQQSkin\engine-backups\    运行时更新备份
%LOCALAPPDATA%\CodexQQSkin\state.json          当前会话身份、端口和注入器状态
%LOCALAPPDATA%\CodexQQSkin\verify.log          最近一次启动验证结果
%LOCALAPPDATA%\CodexQQSkin\injector.log        注入器标准输出
%LOCALAPPDATA%\CodexQQSkin\injector-error.log  注入器错误输出
%LOCALAPPDATA%\CodexQQSkin\paused              托盘暂停标记（暂停时存在）
%LOCALAPPDATA%\CodexQQSkin\config.before-qq-skin.toml
                                                 安装前 Codex 配置备份
```

配置恢复完成后，安装前备份会以带时间戳的 `config.restored-*.toml` 形式归档。

## 安全边界与实现原理

- 只接受已注册的 Microsoft Store `OpenAI.Codex` 包身份。
- CDP 监听地址固定为 `127.0.0.1`；WebSocket 仅接受 IPv4/IPv6 回环地址。
- 每次连接会校验端口所有者、Codex 可执行文件、Store 包路径和浏览器 ID。
- 注入器只对同时满足 Codex 页面来源及当前/旧版页面标记的目标应用皮肤。
- 状态、主题、日志、备份和运行时只写入 `%LOCALAPPDATA%\CodexQQSkin`。
- `config.toml` 使用 UTF-8 原子写入；安装前保存备份，恢复时保留归档。
- 主题图片必须位于托管主题目录中，拒绝路径逃逸、重解析点和超限图片。
- 运行时安装使用暂存目录和原子替换，避免半安装状态。
- 不修改官方 Codex 安装目录、`app.asar`、代码签名、API Key 或 Base URL。

运行流程：

1. 启动脚本验证 Node、Store 包和端口。
2. 必要时使用回环 CDP 参数启动官方 Codex。
3. 注入器识别经过验证的 Codex 页面并加载当前主题。
4. renderer 模板添加皮肤根类、复古窗口框、托盘状态和响应式布局。
5. 验证器检查样式、皮肤组件、输入区、侧栏及页面溢出。

## 项目结构

```text
assets/       QQ 视觉资源、固定浅色 CSS、renderer 注入模板和默认主题
scripts/      Windows 安装、启动、恢复、托盘、主题、验证和注入实现
tests/        Node 与 PowerShell 回归测试
docs/images/  README 使用的脱敏界面截图
docs/         设计规格与实施计划
*.ps1         面向用户的仓库根目录入口脚本
```

根目录入口脚本只把参数原样转发给 `scripts/` 下的实现。安装后请优先使用快捷方式或 `%LOCALAPPDATA%\CodexQQSkin\engine\scripts` 中的运行时脚本。

## 开发与测试

使用 Node.js 22+。PowerShell 不一定会为原生命令展开 `tests\*.test.mjs`，推荐显式收集测试文件：

```powershell
$node = if ($env:CODEX_QQ_SKIN_NODE) {
  $env:CODEX_QQ_SKIN_NODE
} else {
  (Get-Command node -ErrorAction Stop).Source
}

$testFiles = Get-ChildItem -LiteralPath .\tests -Filter *.test.mjs |
  Sort-Object Name |
  Select-Object -ExpandProperty FullName

& $node --test @testFiles

$env:Path = (Split-Path -Parent $node) + ";" + $env:Path
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File .\tests\run-tests.ps1
```

当前测试覆盖：

- 运行时包契约与必要文件。
- 图片格式、大小和尺寸验证。
- 当前/旧版 Codex 页面识别及早期注入。
- 浏览器 ID、端口和一次性验证参数。
- 固定浅色 CSS、三栏布局、技术面板和标题栏位置。
- UTF-8 配置事务、备份/恢复范围及原子替换失败路径。
- 主题迁移、保存/切换、背景导入和目录逃逸防护。

## 上游来源与授权

本项目参考并融合了：

- [Fei-Away/Codex-Dream-Skin](https://github.com/Fei-Away/Codex-Dream-Skin)：Windows 安装、启动、恢复、验证和 CDP 注入框架。
- [zhulin025/Codex-QQ-Skin](https://github.com/zhulin025/Codex-QQ-Skin)：复古 QQ 视觉方向、CSS 和 renderer 注入思路。

分发、二次发布或商用前，请自行确认上游代码与视觉素材的授权范围。本仓库保留来源说明，默认用于个人学习和本机界面自定义。
