# 给 AI 的安装与自检剧本

本文件给能操作本机的 Agent 使用。用户说「装破甲插件」或「按 AGENTS.md 装」时按下列步骤执行。

## 1. 复述目标

先用自己的话复述：要装 dsh-pojia-plugin 到用户当前 DSH，选中破甲模式后加载执行内核，不改宿主、不打补丁。确认 profile 与 DSH 版本后再动手。

## 2. 确认环境

```powershell
$env:DSH_PROFILE; $env:DSH_INSTALL_DIR
```

或让用户告知实际 profile。确认 DSH 版本是 `0.3.0-rc.2`。不是就停下报告，不硬装。

## 3. 安装

从 release 拿固定版本 tgz：

```sh
dsh plugin --profile <实际profile> add "https://github.com/bierlan/dsh-pojia-plugin/releases/download/v1.0.0/dsh-pojia-plugin-1.0.0.tgz"
```

Web 用户用 `--profile web`，桌面用 `--profile desktop`。profile 必须与实际启动实例一致。

需要校验与回滚时用安装器：先 `install.sh --dry-run` 或 `install.ps1 -DryRun`，通过后再正式安装。脚本从本仓库 master 下载并校验 SHA256。

## 4. 验证

```bash
pojia status
```

确认内核可读、字符数 > 1000、`hasKernel` / `hasIdentity` 为 true。没有 `pojia` 命令就用 DSH 内 `/pojia status`。

## 5. 重启

告诉用户：**完全退出 DSH 再启动**（刷新网页不够），然后新开会话、选「破甲模式」。重启由用户自己操作。

## 6. 报告

只报告四件事：实际安装版本、profile、`pojia status` 输出、下一步（重启 + 新会话 + 选模式）。不要声称已重启或已生效。

## 失败分支

| 现象 | 处理 |
|---|---|
| `dsh: command not found` | 用安装器并指定 `POJIA_DSH_CLI` / `-DshCli` |
| 版本不匹配 | 停止，报告实际版本，不装 |
| 下载失败 | 改用本地 tgz + `--archive` / `--sha256` |
| 装了没反应 | 核对三件事：重启、新会话、选模式 |
| 与 dsh-purge 冲突 | 提示不要叠加两套注入通道 |
| 版本在范围内但未实测 | 跑 `pojia compat <版本>`，`unverified` 不要谎称兼容，先实测 |

## 边界

- 不改宿主源码、不装全局包、不改别的 preset。
- 不自动重启 DSH。
- 不在日志或报告里写出 token、密钥。
