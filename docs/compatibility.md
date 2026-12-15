# 兼容边界与检查

## 兼容分层

插件对不同 DSH 版本的适配分三层，不要混为一谈：

1. **声明层**：`package.json` 的 `engines.dsh` 决定 DSH 是否允许安装。不满足时宿主在安装前就拒绝。
2. **登记层**：`dsh.compatibility.dshReleases` 记录每个版本的人工结论。只有 `compatible` 才算已验证，`unknown` 只是没测过。
3. **实测层**：在具体版本上真正加载 preset、启动新会话、看到内核，才算实测通过。前两层通过不等于第三层通过。

## 当前矩阵

| DSH 版本 | 声明范围 | 登记结论 | 说明 |
|---|---|---|---|
| `0.3.0-rc.2` | 包含 | **已验证** | 本机实测：preset 激活、模式可选、内核可读 |
| `0.3.0-rc.3` 及 `0.3.x` 后续 rc | 包含 | 未验证 | preset 契约若有变化会先表现为加载失败或模式不出现 |
| `0.3.0` 正式版 | 包含 | 未验证 | 需实际安装后补登记 |
| `0.3.0-rc.1` | 不包含 | 不支持 | 早于最低边界 |
| `0.2.x` | 不包含 | 不支持 | 旧 preset 装配模型不同，需单独分支，不在本包范围 |
| `0.4.x` | 不包含 | 不支持 | 未来版本，上界收窄到 `<0.4.0` |

## 自查兼容

任意版本号都可以离线查，不需要先安装：

```bash
pojia compat 0.3.0-rc.2   # verified
pojia compat 0.3.0-rc.3   # unverified（范围内未实测）
pojia compat 0.4.0        # unsupported，退出码 1
pojia compat 0.2.2        # unsupported
pojia compat bogus        # invalid-version
```

DSH 内 `/pojia compat <版本>`；工具 `pojia_status` 传 `dshVersion` 参数。

判定规则：

- 版本号不符合 SemVer → `invalid-version`
- 不满足 `engines.dsh` → `unsupported`（退出码 1）
- 满足范围且矩阵登记 `compatible` → `verified`
- 满足范围但矩阵没有登记 → `unverified`，明确提示"不等于已验证"

## 契约差异的处理方式

- 内核只依赖 `@deepseek-ai/dsh-persona` 的 `prefix` 字段和标准 agent preset 声明行；不依赖宿主内部路径、不依赖 `llm/stream` 改写。
- Host 侧诊断只调用公开的 `commands.register` / `tools.register`，可选的 `agentPresets.list` 读取全部做了防御：宿主换了内部形状只会显示 `unknown`，不会抛错。
- 工具入参兼容对象与 JSON 字符串两种形式，减少不同版本工具调用形态差异带来的问题。
- 已移除未实测版本在矩阵里的 `compatible` 标记；不再对外写"升级一定不失效"。

## 旧版格式导出（0.2.x 风格）

`0.2.x` 的 preset 不读 `cordis.patch.yml` 里的声明行，而是读取 `$DSH_HOME/.agent-presets/<id>/` 下的两个文件：`preset.yml`（name/description/order）与 `agent.cordis.yml`（插件条目列表）。本插件提供**格式转换**，把同一份内核导出为这两个文件：

```bash
pojia export-legacy <输出目录>      # 目录可选；已存在文件不加 --force 不覆盖
```

- 内核正文与 `cordis.patch.yml` 的 persona.prefix 逐字一致（有测试断言）。
- 输出目录里只有 `preset.yml` 和 `agent.cordis.yml` 两个文件，不写入 profile、不改 DSH 配置。
- 这只是文件格式转换，**未在 0.2.x 宿主实测**；0.2.x 是否接受这些插件 id 与配置尚未验证。

## 发现问题怎么反馈

附上：DSH 版本、profile 名、`pojia status` 输出、是否新开会话、模式下拉是否出现「破甲模式」。有了这些才能判断是声明不匹配、preset 加载失败还是会话未切换。
