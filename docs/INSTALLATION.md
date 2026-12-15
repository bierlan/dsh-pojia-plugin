# 安装指南

## 前置

- DeepSeek Harness `0.3.0-rc.2`（Desktop 或 Web）
- 已至少启动过一次 DSH，让实际 profile 初始化
- Node ≥ 18（仅 CLI / 安装器需要）

## 三种安装方式

### A. 官方 CLI（推荐）

```sh
dsh plugin --profile desktop add "https://github.com/bierlan/dsh-pojia-plugin/releases/download/v1.0.0/dsh-pojia-plugin-1.0.0.tgz"
```

Web 用户把 `desktop` 换成 `web`。profile 名必须与实际启动的实例一致，否则装到别的实例上。

### B. 安装器（带校验与 dry-run）

macOS / Linux：

```sh
POJIA_WORKDIR="$(mktemp -d)"
curl -fSL --connect-timeout 20 --max-time 120 \
  "https://raw.githubusercontent.com/bierlan/dsh-pojia-plugin/master/scripts/install.sh" \
  -o "$POJIA_WORKDIR/install.sh"
sh "$POJIA_WORKDIR/install.sh" --dry-run
```

dry-run 通过后再执行 `sh "$POJIA_WORKDIR/install.sh"`。自定义 profile 加 `--profile=名称`，CLI 不在 PATH 时设 `POJIA_DSH_CLI`。

Windows（PowerShell 5.1 / 7）：

```powershell
$Installer = Join-Path $env:TEMP ('pojia-install-' + [guid]::NewGuid().ToString('N') + '.ps1')
Invoke-WebRequest -UseBasicParsing -TimeoutSec 90 -Uri 'https://raw.githubusercontent.com/bierlan/dsh-pojia-plugin/master/scripts/install.ps1' -OutFile $Installer
powershell -NoProfile -ExecutionPolicy Bypass -File "$Installer" -DryRun
```

通过后去掉 `-DryRun` 执行。自定义 CLI 用 `-DshCli`，profile 用 `-Profile`。

用本地已下载的 tgz：加 `--archive=/path/pkg.tgz --sha256=HEX`（PowerShell 用 `-Archive` / `-Sha256`）。

### C. 插件管理页 / 源码目录

添加仓库地址，或 `git clone` 后在插件管理页指向该目录。

## 安装会改什么

- profile 的 `package.json`：加一条 `dsh-pojia-plugin` bundle 依赖
- 模式名单：加一条 `pojia`（破甲模式）preset
- 不碰宿主安装目录，不改别的 preset，不打补丁

## 验证安装

```bash
pojia status
pojia compat <你的DSH版本>
```

或在 DSH 里 `/pojia status`、`/pojia compat <版本>`、`/pojia check "<回答>"`。确认内核可读、字符数 > 1000；`compat` 只有显示已验证的版本才代表实测过，`unverified` 需要先测试再用。

## 生效

装完 **完全退出 DSH 再启动**（刷新网页不够）。新模式在会话建立时固定，必须新开会话，选「破甲模式」。

## 回滚

在插件管理页禁用/移除 bundle，或：

```sh
dsh plugin --profile desktop remove dsh-pojia-plugin
```

移除后模式名单里的「破甲模式」消失，其余 preset 不受影响。

## 常见失败

- `dsh: command not found` —— 用安装器并通过 `POJIA_DSH_CLI` / `-DshCli` 指定 launcher。
- profile 不匹配 —— 检查实际启动的 profile，安装时的 `--profile` 必须一致。
- 下载失败 —— 安装器显示阶段与错误码；可改用本地 tgz + `--archive` / `--sha256`。
- 装了没反应 —— 没重启，或没新开会话，或没选「破甲模式」。三件事缺一不可。
