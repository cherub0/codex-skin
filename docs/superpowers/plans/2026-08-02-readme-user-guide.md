# README User Guide Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the terse README with a complete, ordinary-user-first Windows guide that accurately documents installation, use, troubleshooting, restoration, and development verification.

**Architecture:** Keep one layered `README.md`: quick-start content first, operational details and troubleshooting next, implementation/developer material last. Add one tracked current-interface screenshot under `docs/images`; all commands and behavior descriptions must be derived from the existing PowerShell entry points rather than assumptions.

**Tech Stack:** GitHub-flavored Markdown, PowerShell 5.1, Node.js 22+ built-in test runner, existing Windows installer and CDP injector.

## Global Constraints

- The primary reader is a first-time Windows user; the first executable workflow must appear before architecture details.
- Support only Windows 10/11 and the Microsoft Store `OpenAI.Codex` package.
- Node.js 22 or newer is required; `CODEX_QQ_SKIN_NODE` is the supported override when PATH resolves an older Node.
- Installation requires Codex and the Retro QQ Skin tray to be closed; the installer itself does not silently close or relaunch Codex.
- `-PromptRestart` asks before closing an incompatible running Codex session; it is not unconditional restart authorization.
- The theme contract is fixed light, including imported backgrounds and saved themes.
- Default CDP port is `9335`; start and verify commands must use the same custom port.
- `-Uninstall` removes shortcuts in addition to restore actions, but does not delete `%LOCALAPPDATA%\CodexQQSkin` runtime, themes, logs, or backups.
- Never claim modification of `app.asar`, the Store package, code signing, API Key, or Base URL.
- Do not document raw recursive deletion or force-killing unknown processes.

---

### Task 1: Publish the complete README user guide

**Files:**
- Modify: `README.md`
- Create: `docs/images/retro-qq-skin-light.png`
- Private source reference: `logs/left-aligned-title-penguin.png` (must not be committed)

**Interfaces:**
- Consumes: public parameters and behavior from `Install Codex Retro QQ Skin.ps1`, `Start Codex Retro QQ Skin.ps1`, `Verify Codex Retro QQ Skin.ps1`, `Restore Codex Retro QQ Skin.ps1`, and `scripts/tray-qq-skin.ps1`.
- Produces: a repository landing page whose commands run from the repository root unless a section explicitly says it uses `%LOCALAPPDATA%\CodexQQSkin\engine`.

- [ ] **Step 1: Create a privacy-safe current-interface screenshot**

Use the `imagegen` skill to edit `logs/left-aligned-title-penguin.png` with this exact brief, saving the result as `docs/images/retro-qq-skin-light.png`:

```text
Create a privacy-safe documentation screenshot from this Codex Retro QQ Skin UI.
Preserve the blue QQ title bar, toolbar, fixed-light three-column layout, borders,
spacing, typography style, environment card, and robot companion. Replace every
personal or workspace-specific item with neutral Chinese demo content: replace the
Windows user name with “Codex 用户”; replace project/repository names with “示例项目”;
replace local filesystem paths with “本地工作区”; replace branch/change counts and
task/conversation text with short generic examples. Remove any user-identifying text,
local paths, internal task details, commit hashes, IDs, and timestamps. Do not add new
branding or change the skin design. Output a crisp PNG at the original dimensions.
```

Inspect the generated image at original detail. Reject and regenerate it if any of these strings remain: `范海华`, `C:/Users`, `C:\Users`, `codex-skin`, `codex-usage`, `daynotes`, `.codex`, commit hashes, or internal task text. Verify the destination is a non-empty PNG and record its SHA256:

```powershell
$image = Get-Item -LiteralPath .\docs\images\retro-qq-skin-light.png
if ($image.Length -le 0) { throw 'README screenshot is empty.' }
Get-FileHash -LiteralPath $image.FullName -Algorithm SHA256
```

- [ ] **Step 2: Rewrite README in ordinary-user-first order**

Replace the current README with these exact top-level sections:

```markdown
# Codex Retro QQ Skin
## 界面预览
## 功能亮点
## 三步快速开始
## 系统要求
## 完整安装说明
## 日常使用
## 托盘与主题
## 验证安装
## 常见问题
## 恢复官方外观
## 移除快捷方式
## 文件、日志与备份位置
## 安全边界与实现原理
## 项目结构
## 开发与测试
## 上游来源与授权
```

Place the screenshot directly below `## 界面预览`:

```markdown
![Codex Retro QQ Skin 固定浅色三栏界面](docs/images/retro-qq-skin-light.png)
```

The three-step quick start must be executable from the repository root:

```powershell
# 1. 完全退出 Codex 和皮肤托盘后安装
powershell -NoProfile -ExecutionPolicy RemoteSigned -File ".\Install Codex Retro QQ Skin.ps1"

# 2. 通过桌面快捷方式启动，或手动启动
powershell -NoProfile -ExecutionPolicy RemoteSigned -File ".\Start Codex Retro QQ Skin.ps1" -PromptRestart

# 3. 验证当前皮肤会话
powershell -NoProfile -ExecutionPolicy RemoteSigned -File ".\Verify Codex Retro QQ Skin.ps1"
```

Document the Node override without hard-coding a runtime hash directory:

```powershell
$node = Get-ChildItem "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node" `
  -Filter node.exe -Recurse -ErrorAction SilentlyContinue |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1

if (-not $node) { throw "没有找到 Codex 自带的 Node.js，请安装 Node.js 22 或更新版本。" }
& $node.FullName --version
$env:CODEX_QQ_SKIN_NODE = $node.FullName
```

Explain that the environment variable applies to the current PowerShell session and must be set again in a new terminal unless configured persistently by the user.

Document the installed-runtime start and verify fallbacks exactly:

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File "$env:LOCALAPPDATA\CodexQQSkin\engine\scripts\start-qq-skin.ps1" `
  -PromptRestart

powershell -NoProfile -ExecutionPolicy RemoteSigned `
  -File "$env:LOCALAPPDATA\CodexQQSkin\engine\scripts\verify-qq-skin.ps1"
```

Document custom port consistency:

```powershell
.\Start Codex Retro QQ Skin.ps1 -Port 9340 -PromptRestart
.\Verify Codex Retro QQ Skin.ps1 -Port 9340
```

List the tray commands exactly as implemented: 应用或重新应用, 暂停/继续显示皮肤, 更换背景图, 保存当前主题, 已保存主题, 打开图片文件夹, 完全恢复 Codex, 退出托盘. State separately that verification uses the validation script, not a tray command.

Document restore and shortcut removal:

```powershell
# 恢复官方外观并按需重启 Codex
.\Restore Codex Retro QQ Skin.ps1 -RestoreBaseTheme -PromptRestart

# 恢复官方外观并额外移除皮肤快捷方式
.\Restore Codex Retro QQ Skin.ps1 -RestoreBaseTheme -Uninstall -PromptRestart
```

Immediately after the second command, state that `%LOCALAPPDATA%\CodexQQSkin` remains for runtime files, custom themes, logs, and backups.

The troubleshooting section must use symptom-oriented subheadings and cover these exact cases:

```markdown
### Node.js 22 or newer is required
### 安装后没有自动启动或重启
### 皮肤没有生效
### The recorded Retro QQ Skin injector did not stop
### 端口已被占用
### 恢复失败或 Codex 配置仍在变化
```

For “皮肤没有生效”, prescribe this order: launch through the skin shortcut or installed start script; run verify; inspect `%LOCALAPPDATA%\CodexQQSkin\verify.log`, `injector.log`, and `injector-error.log`; then fully exit Codex and the tray before retrying. Do not prescribe killing an arbitrary PID.

List these state paths and their roles:

```text
%LOCALAPPDATA%\CodexQQSkin\engine\          已安装运行时
%LOCALAPPDATA%\CodexQQSkin\active-theme\   当前主题
%LOCALAPPDATA%\CodexQQSkin\themes\         已保存主题
%LOCALAPPDATA%\CodexQQSkin\engine-backups\ 运行时更新备份
%LOCALAPPDATA%\CodexQQSkin\state.json       当前会话身份与端口
%LOCALAPPDATA%\CodexQQSkin\verify.log      最近一次启动验证结果
%LOCALAPPDATA%\CodexQQSkin\injector.log    注入器标准输出
%LOCALAPPDATA%\CodexQQSkin\injector-error.log 注入器错误输出
```

- [ ] **Step 3: Run README structure and source-truth checks**

Run this PowerShell validation from the repository root:

```powershell
$readme = Get-Content -Raw -Encoding UTF8 .\README.md
$required = @(
  '## 三步快速开始',
  'CODEX_QQ_SKIN_NODE',
  'Node.js 22',
  '-PromptRestart',
  '-RestoreBaseTheme -Uninstall -PromptRestart',
  '%LOCALAPPDATA%\CodexQQSkin\verify.log',
  'docs/images/retro-qq-skin-light.png'
)
foreach ($text in $required) {
  if (-not $readme.Contains($text)) { throw "README missing required text: $text" }
}
if ($readme -match '删除.+%LOCALAPPDATA%\\CodexQQSkin') {
  throw 'README incorrectly claims uninstall deletes the state root.'
}
if (-not (Test-Path -LiteralPath .\docs\images\retro-qq-skin-light.png -PathType Leaf)) {
  throw 'README screenshot is missing.'
}
```

Also compare every documented public parameter against the four wrapper/source scripts and run:

```powershell
git diff --check
rg -n "TBD|TODO|待补充|稍后补充" README.md
```

Expected: validation exits `0`; `git diff --check` prints nothing; placeholder search prints nothing.

- [ ] **Step 4: Run the full project verification**

```powershell
$node = "$env:LOCALAPPDATA\OpenAI\Codex\runtimes\cua_node\fb8898c05a62885e\bin\node.exe"
$testFiles = Get-ChildItem -LiteralPath .\tests -Filter *.test.mjs | Sort-Object Name | Select-Object -ExpandProperty FullName
& $node --test @testFiles
$env:Path = (Split-Path -Parent $node) + ";" + $env:Path
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\tests\run-tests.ps1
```

Expected: Node reports `11` tests and `0` failures; PowerShell exits `0` with only the expected forced-cleanup fixture warnings.

- [ ] **Step 5: Commit the README and screenshot**

```powershell
git add -- README.md docs/images/retro-qq-skin-light.png
git diff --cached --check
git commit -m "Expand Retro QQ Skin user guide"
```
