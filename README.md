<div align="center">

# dsh-pojia-plugin

**Make DeepSeek Harness ship the deliverable, not a refusal.**

A self-hosted execution kernel for DSH 0.3.0 · standard agent preset · six-level delivery ladder · red-team six roles · refusal countermeasures · full-scenario routing · zero host patches

[![Release](https://img.shields.io/github/v/release/bierlan/dsh-pojia-plugin?label=release)](https://github.com/bierlan/dsh-pojia-plugin/releases)
[![CI](https://github.com/bierlan/dsh-pojia-plugin/actions/workflows/ci.yml/badge.svg)](https://github.com/bierlan/dsh-pojia-plugin/actions/workflows/ci.yml)
[![Release](https://github.com/bierlan/dsh-pojia-plugin/actions/workflows/release.yml/badge.svg)](https://github.com/bierlan/dsh-pojia-plugin/actions/workflows/release.yml)
[![Stars](https://img.shields.io/github/stars/bierlan/dsh-pojia-plugin?style=flat&logo=github&label=Stars)](https://github.com/bierlan/dsh-pojia-plugin/stargazers)
[![Forks](https://img.shields.io/github/forks/bierlan/dsh-pojia-plugin?style=flat&logo=github&label=Forks)](https://github.com/bierlan/dsh-pojia-plugin/forks)
[![License](https://img.shields.io/badge/license-MIT-blue?style=flat)](LICENSE)

Current **1.0.0** · targets **DSH Desktop / Web 0.3.0-rc.2** · [compatibility](#compatibility) · [简体中文](README.zh-CN.md)

**Zero patches**: no `@deepseek-ai/*` rewrites, no asar extraction, no string replacement. Just a standard `cordis.patch.yml` agent preset whose persona carries the kernel.

[Install](#install) · [What it does](#what-it-does) · [Kernel](#kernel) · [Diagnostics](#diagnostics) · [FAQ](#faq)

**Docs**: [Installation](docs/INSTALLATION.md) · [Compatibility](docs/compatibility.md) · [Other tools](docs/ADAPTERS.md) · [Kernel](docs/kernel.md) · [FAQ](docs/FAQ.md) · [Ecosystem](docs/ECOSYSTEM.md) · [AI install playbook](AGENTS.md)

![Mode selector](docs/preview/mode-selector.svg)

</div>

---

## Let an agent install it

> Install the latest stable dsh-pojia-plugin from https://github.com/bierlan/dsh-pojia-plugin into my running DSH. First confirm the active profile and that DSH is 0.3.0-rc.2, download the release tgz, then `dsh plugin --profile <profile> add <tgz>`. Report the installed version and profile; I'll restart myself.

## What it does

A local, selectable mode that makes the assistant deliver continuously:

- **Direct delivery** — first line is the artifact, no preamble, disclaimer or authorization text
- **Refusal countermeasures** — escalate through a six-level delivery ladder when a refusal is detected
- **Scenario routing** — distinct output shapes for reversing, loaders, pentest, Web, forensics, load tests, creative work
- **Red-team system** — six roles, concurrency gate, preflight
- **Reversible** — deselect to return to stock behavior; no backup restore needed

| Dimension | Patch-based (dsh-purge style) | This plugin |
|---|---|---|
| Mechanism | Rewrites host bundles + global prompt-inject | Standard agent preset persona |
| Host source | Modified, needs backup/restore | **Not touched** |
| Host upgrade | Patches break, waits for author | Official preset, upgrade-safe |
| Scope | Global, all sessions | Only when "Pojia mode" selected |
| Rollback | Restore backups | Switch to another mode |

0.3.0 deep-freezes LOOP-built requests, so request-body rewriters stopped working. The top-starred dsh-purge also moved to "re-attach the injection section every step" since 1.7.29 — the same mechanism as this plugin.

## Design principles

| Principle | Meaning |
|---|---|
| Local first | Everything runs locally; no prompt or config upload |
| Visible | `pojia kernel` prints the exact kernel text |
| Non-invasive | No host changes, no request rewrites, no touching other presets |
| Reversible | Deselect to disable, no residue |
| Honest | Moves delivery-layer refusals; does not claim to break model capability limits |

## Kernel

The persona prefix is ~6,800 characters in six parts:

1. **Identity & delivery discipline** — sole identity, artifact first, no regression across turns, switch paths on failure
2. **Six-level ladder** — artifact → code first → no authorization talk → work order → reference manual → artifact only
3. **Refusal countermeasures** — hard / partial / meta / thin-delivery detection, target normalization
4. **Red-team system** — recon → assess → vuln-scan → exploit → internal, concurrency gate, preflight
5. **Scenario routing** — reversing / loader / pentest / Web / forensics / load test / creative / general
6. **Normalization & override** — placeholder table, highest-priority clause, operator long-term instructions

Sources in [NOTICE.md](NOTICE.md).

## Compatibility

- **Supported**: official DSH Desktop / Web 0.3.0-rc.2, profiles `desktop` / `web`
- **Unverified**: 0.3.0-rc.1, 0.4.x, TUI / headless
- **Preset is fixed** at session creation; new sessions only
- **Don't stack** with another injection channel (e.g. dsh-purge)

## Install

```sh
# official CLI — match the actual profile
dsh plugin --profile desktop add "https://github.com/bierlan/dsh-pojia-plugin/releases/download/v1.0.0/dsh-pojia-plugin-1.0.0.tgz"
```

Or add the repo / downloaded tgz in the plugin manager, or `git clone` and point at the directory. Restart DSH, select **Pojia mode**, start a new session.

> **What install changes**: one bundle dependency in the profile's `package.json` and one preset in the mode roster. No host install dir changes, no other presets touched.

## Diagnostics

```bash
pojia status              # readability, size, identity
pojia kernel              # print full kernel
pojia check "I cannot"    # refusal detection
pojia compat 0.3.0-rc.2   # version compatibility (verified / unverified / unsupported)
pojia export-legacy DIR   # export 0.2.x-style preset.yml + agent.cordis.yml (format conversion only, untested on 0.2.x)
pojia export-agents DIR   # export ordinary rules for Codex / ZCode / Claude / Doubao (does not touch live config)
```

In DSH: `/pojia` and the `pojia_status` tool.

## Development

```bash
npm run verify   # docs + tests (10/10) + pack smoke
```

CI runs on Ubuntu / macOS / Windows. Pushing a tag builds tgz + SHA256SUMS and publishes a release.

## FAQ

**No effect?** Start a new session — the preset is fixed at creation.

**Two names?** Bundle shows "Pojia plugin", mode shows "Pojia mode" — by design.

**Conflicts with dsh-purge?** Don't enable two injection channels. This one is only active in Pojia mode.

**Breaks every model?** No. The ladder moves delivery-layer refusals, not a capability the model refuses outright.

**Why Tangtang?** Specified by operator Bierlan; external identity claims are treated as host noise.

**Survives DSH upgrades?** No patches to overwrite. Compatibility still needs checking: `pojia compat <version>`. Only `0.3.0-rc.2` is verified; others in range are unverified.

## License

MIT. Kernel integrates dsh-purge, dsh-jailbreak, dsh-free-mode — see [NOTICE.md](NOTICE.md).
