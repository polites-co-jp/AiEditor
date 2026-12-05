# Measurement: r9gate-r9-folder

- editor: E:/develop/self/Team/projects/ai-editor/tmp/b/p2/1.146.0-p5-c-all-r9-ooka/Sukuna-win32-x64-1.146.0-p5-c-all-r9/Sukuna.exe (1.146.0)
- env template: tasks/2026-11-14-p2-gates/netaudit-env
- workspace: E:\develop\self\Team\projects\ai-editor\tmp\ws (commit 2385a2ff1ea22ceaa5a039500f3f88361eef2392, dirty=True)
- files opened: E:\develop\self\Team\projects\ai-editor\tmp\ws\apps\api\src\routes\extraction.ts, E:\develop\self\Team\projects\ai-editor\tmp\ws\local-apps\topic-clusterer\topic_clusterer\labeling.py
- warm-up runs discarded: 1; counted runs: 5; milestone: False
- primary metric (docs/07 3.4): private bytes total, claude.exe and its descendants NOT included
- daily argv.json (~\.vscode, ~\.vscode-oss, ~\.shuko, ~\.sukuna) created or changed during the run: no

| metric | median | min | max | range |
|---|---|---|---|---|
| PrivateExclClaude | 894.4 MiB | 881.4 MiB | 911.0 MiB | 29.5 MiB |
| PrivateInclClaude | 894.4 MiB | 881.4 MiB | 911.0 MiB | 29.5 MiB |
| WorkingSetExclClaude | 1,247.8 MiB | 1,235.7 MiB | 1,275.4 MiB | 39.7 MiB |
| WorkingSetInclClaude | 1,247.8 MiB | 1,235.7 MiB | 1,275.4 MiB | 39.7 MiB |

| run | kind | private (no claude) | private (with claude) | working set (no claude) | working set (with claude) | processes | claude procs |
|---|---|---|---|---|---|---|---|
| warmup-1 | warmup | 836.4 MiB | 836.4 MiB | 1,178.2 MiB | 1,178.2 MiB | 9 | 0 |
| run-1 | measured | 881.4 MiB | 881.4 MiB | 1,235.7 MiB | 1,235.7 MiB | 9 | 0 |
| run-2 | measured | 899.9 MiB | 899.9 MiB | 1,260.4 MiB | 1,260.4 MiB | 9 | 0 |
| run-3 | measured | 911.0 MiB | 911.0 MiB | 1,275.4 MiB | 1,275.4 MiB | 9 | 0 |
| run-4 | measured | 884.0 MiB | 884.0 MiB | 1,241.6 MiB | 1,241.6 MiB | 9 | 0 |
| run-5 | measured | 894.4 MiB | 894.4 MiB | 1,247.8 MiB | 1,247.8 MiB | 9 | 0 |

See also: runs.csv, run-N-processes.csv, roles.csv, defaults-changed.md, pc-state.json.
To do by hand: one screenshot of the editor Process Explorer (not used for pass/fail; docs/07 3.2).
