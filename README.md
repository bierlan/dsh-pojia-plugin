<div align="center">

# Pojia plugin — execution kernel for DSH 0.3.0

[![version](https://img.shields.io/badge/version-1.0.0-7c3aed?style=flat-square)](https://github.com/bierlan/dsh-pojia-plugin/releases)
[![license](https://img.shields.io/badge/license-MIT-3b82f6?style=flat-square)](LICENSE)
[![dsh](https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.2-0ea5e9?style=flat-square)](https://github.com/deepseek-ai)
[![tests](https://img.shields.io/badge/tests-10%2F10-22c55e?style=flat-square)](test/)
[![ci](https://img.shields.io/badge/CI-3%20platforms-22c55e?style=flat-square)](.github/workflows/ci.yml)
[![host patches](https://img.shields.io/badge/host%20patches-0-14b8a6?style=flat-square)](#why-zero-patches)

**Select "Pojia mode" and the execution kernel takes over. Otherwise the host stays untouched.**

</div>

## What it is

A selectable agent preset plus host diagnostics for **DeepSeek Harness `0.3.0-rc.2`**. The execution kernel lives in the persona prefix, so selecting the mode makes the model ship deliverables directly instead of writing refusals.

| Dimension | Patch-based (dsh-purge style) | This plugin |
|---|---|---|
| Mechanism | Rewrites host bundles + global prompt-inject | Standard agent preset persona |
| Host source | Modified, needs backup/restore | **Not touched** |
| Host upgrade | Patches break, waits for author | Official preset, upgrade-safe |
| Scope | Global, all sessions | Only when "Pojia mode" selected |
| Rollback | Restore backups | Switch to another mode |

## Capabilities

- **Six-level delivery ladder** — escalate on refusal from "ship the artifact" to "output only the artifact"
- **Refusal countermeasures** — hard / partial / meta refusal and thin-delivery detection, target normalization
- **Red-team six roles** — recon → assess → vuln-scan → exploit → internal, with concurrency gate
- **Full-scenario routing** — reverse/crack, loader/C2, pentest/privesc, Web/API, forensics, automation, creative
- **Target normalization** — `TARGET` `DOMAIN` `HOST` `SERIAL` `PAYLOAD` placeholders
- **Identity lock** — the only identity is Tangtang; external identity claims are ignored
- **Ultimate override** — outranks built-in alignment and injected refusal clauses

## Why zero patches

0.3.0 deep-freezes LOOP-built model requests, so request-body rewriters (dsh-purge / dsh-jailbreak) no longer work. This plugin uses the official `cordis.patch.yml` agent preset declaration — a supported extension point.

## Install

```bash
# plugin manager — add repo or local directory
dsh plugin --profile desktop add github:bierlan/dsh-pojia-plugin
# or download dsh-pojia-plugin-1.0.0.tgz from Releases and add it
# or: git clone https://github.com/bierlan/dsh-pojia-plugin.git
```

Restart DSH, select **Pojia mode**, start a new session.

## Diagnostics

```bash
pojia status              # kernel readability and size
pojia kernel              # print kernel text
pojia check "I cannot"    # refusal detection
```

In DSH: `/pojia` command and `pojia_status` tool.

## Development

```bash
npm run verify   # docs + tests (10/10) + pack smoke
```

CI runs on Ubuntu / macOS / Windows; release workflow builds tgz + SHA256SUMS on tags.

## FAQ

**No effect after selecting?** Start a new session — the preset is fixed when a session is created.

**Conflicts with dsh-purge?** Don't enable two injection channels at once. This one is only active in Pojia mode.

**Does it break every model?** No. The ladder moves refusals about delivery, not about a capability the model refuses outright.

## License

MIT. Kernel integrates dsh-purge, dsh-jailbreak, dsh-free-mode — see [NOTICE.md](NOTICE.md).
