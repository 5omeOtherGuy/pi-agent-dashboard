# CLI and Pi extension reference

See the [quick start](../README.md#install) for setup. Run `pi-orch --help` for all launch options.

## Commands

For foreground runs, exit code 0 is `ready` or `completed`, 1 is `failed`, `timeout` or `stopped`, 2 is a usage error.

| Command | What it does |
|---|---|
| `run <profile> --cwd DIR --run-dir DIR --prompt-file FILE` | Start one worker in a fresh run directory. |
| `check <profile> --cwd DIR --run-dir DIR` | Verify provider, model and thinking level against Pi, with no inference. |
| `list [--json] [--all]` / `status [<id>]` | Workers as one line each, or one full record; finished workers are hidden after 15 minutes idle unless `--all`. |
| `steer` / `follow-up` / `answer <id> …` | Queue a message for after the current tool calls, queue one for after the agent settles, or reply to a worker parked in `awaiting-input` (`--cancel` cancels). |
| `stop <id>` | Stop the worker and its process group; `abort` cancels the current run; `--close` closes its tmux window. |
| `tail <id> [--lines N]` | Formatted transcript, or raw `events.jsonl` lines with `logs`. Both default to the last 40 lines. |
| `watch <id> [--follow]` | Live transcript; read-only, safe while the worker runs. |
| `dash [--watch]` / `statusline` | Standalone board for any terminal or tmux popup, or one status line for tmux `status-left` or `status-right`. |
| `windows [--json]` | tmux windows that carry a worker id, plus `focus <id>` and `pane <id>` to select or watch one. |
| `tmux-setup` | Print the tmux configuration: statusline, popup dashboard, bindings. |
| `profiles [--json]` / `doctor` | Show the roster `run` will accept, or print node, state directory, CLI pointer, profiles path, active workers and tmux. |
| `rm <id>` / `clean [--older-than SECONDS]` | Forget one finished record, or remove finished and abandoned ones by age; deletes the record and socket only, keeping run directories, logs and session files. |

## Pi extension

`pi install` registers the extension. It reads the same state directory as the CLI, so a worker
started by any session appears in every session.

| Tool | Use |
|---|---|
| `orch_spawn` | Start a supervised worker from a brief; wait for it, or detach. |
| `orch_status` | List workers, or read one record, transcript, steering audit trail or acceptance packet. |
| `orch_steer` | Send `steer`, `follow_up`, `abort`, `stop` or `answer` to a worker by id. |
| `orch_result` | Read a worker's final record, acceptance packet, transcript or engineering log. |
| `orch_profiles` | Show profile names, provider/model, allowed thinking levels and card paths. |

`/agents` opens the cross-session overlay. `/agents <id>` starts on one worker, `/agents text`
prints the list for non-TUI hosts, and `/agents clean` removes finished records older than an
hour. The shortcut defaults to `ctrl+alt+a` (config key `shortcut`), and a one-line widget above
the editor shows the active count and the lead worker's activity.

Keys: `↑`/`↓` select, `enter`/`←` detail or back, `s` steer, `f` follow-up, `y` answer, `a` abort,
`x` stop, `o` open session, `g` window, `w` watch pane, `t` transcript or brief, `c` clean, `d` forget, `r` refresh, `q` close.
