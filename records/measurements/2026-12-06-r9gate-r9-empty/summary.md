# Measurement: r9gate-r9-empty

- editor: E:/develop/self/Team/projects/ai-editor/tmp/b/p2/1.146.0-p5-c-all-r9-ooka/Sukuna-win32-x64-1.146.0-p5-c-all-r9/Sukuna.exe (1.146.0)
- env template: tasks/2026-11-14-p2-gates/netaudit-env
- workspace: (none; empty window)
- files opened: 
- warm-up runs discarded: 1; counted runs: 5; milestone: False
- primary metric (docs/07 3.4): private bytes total, claude.exe and its descendants NOT included
- daily argv.json (~\.vscode, ~\.vscode-oss, ~\.shuko, ~\.sukuna) created or changed during the run: no

| metric | median | min | max | range |
|---|---|---|---|---|
| PrivateExclClaude | 600.5 MiB | 583.1 MiB | 613.9 MiB | 30.8 MiB |
| PrivateInclClaude | 600.5 MiB | 583.1 MiB | 613.9 MiB | 30.8 MiB |
| WorkingSetExclClaude | 896.9 MiB | 885.1 MiB | 900.8 MiB | 15.7 MiB |
| WorkingSetInclClaude | 896.9 MiB | 885.1 MiB | 900.8 MiB | 15.7 MiB |

| run | kind | private (no claude) | private (with claude) | working set (no claude) | working set (with claude) | processes | claude procs |
|---|---|---|---|---|---|---|---|
| warmup-1 | warmup | 601.2 MiB | 601.2 MiB | 896.1 MiB | 896.1 MiB | 8 | 0 |
| run-1 | measured | 613.9 MiB | 613.9 MiB | 900.8 MiB | 900.8 MiB | 8 | 0 |
| run-2 | measured | 600.5 MiB | 600.5 MiB | 893.7 MiB | 893.7 MiB | 8 | 0 |
| run-3 | measured | 600.9 MiB | 600.9 MiB | 900.3 MiB | 900.3 MiB | 8 | 0 |
| run-4 | measured | 583.1 MiB | 583.1 MiB | 885.1 MiB | 885.1 MiB | 8 | 0 |
| run-5 | measured | 587.5 MiB | 587.5 MiB | 896.9 MiB | 896.9 MiB | 8 | 0 |

See also: runs.csv, run-N-processes.csv, roles.csv, defaults-changed.md, pc-state.json.
To do by hand: one screenshot of the editor Process Explorer (not used for pass/fail; docs/07 3.2).
