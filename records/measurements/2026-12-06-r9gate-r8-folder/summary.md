# Measurement: r9gate-r8-folder

- editor: E:/develop/self/Team/projects/ai-editor/tmp/b/p2/1.146.0-p5-c-all-r8-ooka/Sukuna-win32-x64-1.146.0-p5-c-all-r8/Sukuna.exe (1.146.0)
- env template: tasks/2026-11-14-p2-gates/netaudit-env
- workspace: E:\develop\self\Team\projects\ai-editor\tmp\ws (commit 2385a2ff1ea22ceaa5a039500f3f88361eef2392, dirty=True)
- files opened: E:\develop\self\Team\projects\ai-editor\tmp\ws\apps\api\src\routes\extraction.ts, E:\develop\self\Team\projects\ai-editor\tmp\ws\local-apps\topic-clusterer\topic_clusterer\labeling.py
- warm-up runs discarded: 1; counted runs: 5; milestone: False
- primary metric (docs/07 3.4): private bytes total, claude.exe and its descendants NOT included
- daily argv.json (~\.vscode, ~\.vscode-oss, ~\.shuko, ~\.sukuna) created or changed during the run: no

| metric | median | min | max | range |
|---|---|---|---|---|
| PrivateExclClaude | 906.2 MiB | 888.8 MiB | 913.8 MiB | 25.0 MiB |
| PrivateInclClaude | 906.2 MiB | 888.8 MiB | 913.8 MiB | 25.0 MiB |
| WorkingSetExclClaude | 1,262.5 MiB | 1,246.4 MiB | 1,274.4 MiB | 28.1 MiB |
| WorkingSetInclClaude | 1,262.5 MiB | 1,246.4 MiB | 1,274.4 MiB | 28.1 MiB |

| run | kind | private (no claude) | private (with claude) | working set (no claude) | working set (with claude) | processes | claude procs |
|---|---|---|---|---|---|---|---|
| warmup-1 | warmup | 926.2 MiB | 926.2 MiB | 1,278.7 MiB | 1,278.7 MiB | 9 | 0 |
| run-1 | measured | 896.4 MiB | 896.4 MiB | 1,257.5 MiB | 1,257.5 MiB | 9 | 0 |
| run-2 | measured | 888.8 MiB | 888.8 MiB | 1,246.4 MiB | 1,246.4 MiB | 9 | 0 |
| run-3 | measured | 908.3 MiB | 908.3 MiB | 1,264.1 MiB | 1,264.1 MiB | 9 | 0 |
| run-4 | measured | 913.8 MiB | 913.8 MiB | 1,262.5 MiB | 1,262.5 MiB | 9 | 0 |
| run-5 | measured | 906.2 MiB | 906.2 MiB | 1,274.4 MiB | 1,274.4 MiB | 9 | 0 |

See also: runs.csv, run-N-processes.csv, roles.csv, defaults-changed.md, pc-state.json.
To do by hand: one screenshot of the editor Process Explorer (not used for pass/fail; docs/07 3.2).
