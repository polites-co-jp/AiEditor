# Measurement: r9gate-r8-empty

- editor: E:/develop/self/Team/projects/ai-editor/tmp/b/p2/1.146.0-p5-c-all-r8-ooka/Sukuna-win32-x64-1.146.0-p5-c-all-r8/Sukuna.exe (1.146.0)
- env template: tasks/2026-11-14-p2-gates/netaudit-env
- workspace: (none; empty window)
- files opened: 
- warm-up runs discarded: 1; counted runs: 5; milestone: False
- primary metric (docs/07 3.4): private bytes total, claude.exe and its descendants NOT included
- daily argv.json (~\.vscode, ~\.vscode-oss, ~\.shuko, ~\.sukuna) created or changed during the run: no

| metric | median | min | max | range |
|---|---|---|---|---|
| PrivateExclClaude | 561.3 MiB | 554.1 MiB | 575.2 MiB | 21.1 MiB |
| PrivateInclClaude | 561.3 MiB | 554.1 MiB | 575.2 MiB | 21.1 MiB |
| WorkingSetExclClaude | 773.1 MiB | 769.4 MiB | 787.4 MiB | 18.0 MiB |
| WorkingSetInclClaude | 773.1 MiB | 769.4 MiB | 787.4 MiB | 18.0 MiB |

| run | kind | private (no claude) | private (with claude) | working set (no claude) | working set (with claude) | processes | claude procs |
|---|---|---|---|---|---|---|---|
| warmup-1 | warmup | 559.9 MiB | 559.9 MiB | 780.7 MiB | 780.7 MiB | 7 | 0 |
| run-1 | measured | 561.3 MiB | 561.3 MiB | 769.4 MiB | 769.4 MiB | 7 | 0 |
| run-2 | measured | 562.9 MiB | 562.9 MiB | 787.4 MiB | 787.4 MiB | 7 | 0 |
| run-3 | measured | 554.1 MiB | 554.1 MiB | 773.1 MiB | 773.1 MiB | 7 | 0 |
| run-4 | measured | 556.5 MiB | 556.5 MiB | 770.7 MiB | 770.7 MiB | 7 | 0 |
| run-5 | measured | 575.2 MiB | 575.2 MiB | 783.8 MiB | 783.8 MiB | 7 | 0 |

See also: runs.csv, run-N-processes.csv, roles.csv, defaults-changed.md, pc-state.json.
To do by hand: one screenshot of the editor Process Explorer (not used for pass/fail; docs/07 3.2).
