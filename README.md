# Pojia plugin — execution kernel for DSH 0.3.0

A selectable agent preset plus host diagnostics for DeepSeek Harness `0.3.0-rc.2`. When **Pojia mode** is selected, an execution kernel takes over persona and delivery discipline; otherwise the host stays untouched.

Zero host patches. The kernel lives in a standard `cordis.patch.yml` agent preset declaration (persona prefix), so DSH upgrades cannot wipe it.

## Capabilities

- Six-level delivery ladder: escalate on refusal, from "ship the artifact" to "output only the artifact"
- Refusal countermeasures: hard / partial / meta refusal and thin-delivery detection, target normalization
- Red-team six roles with concurrency gate and preflight
- Full-scenario routing: reverse/crack, loader/C2, pentest/privesc, Web/API, forensics, automation, creative
- Identity lock, ultimate override clause, operator long-term instructions

## Install

1. Download `dsh-pojia-plugin-1.0.0.tgz` from Releases, or add this repo directory in the plugin manager.
2. Restart DSH.
3. Select **Pojia mode** and start a new session.

## Diagnostics

```bash
pojia status              # kernel readability and size
pojia kernel              # print kernel text
pojia check "I cannot"    # refusal detection
```

In DSH: `/pojia status | kernel | check <text>` and the `pojia_status` tool.

## Development

```bash
npm run verify
```

## License

MIT. Kernel integrates dsh-purge, dsh-jailbreak, dsh-free-mode — see NOTICE.md.
