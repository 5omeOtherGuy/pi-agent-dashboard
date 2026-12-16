# pi-agent-dashboard

Run Pi coding agents in the background and monitor or steer them from another Pi session, a terminal or tmux.

**Status: prototype.** Install from a checkout. The CLI and extension interfaces may change.

[![gate](https://github.com/5omeOtherGuy/pi-agent-dashboard/actions/workflows/gate.yml/badge.svg)](https://github.com/5omeOtherGuy/pi-agent-dashboard/actions/workflows/gate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Start a worker with `pi-orch run --detach` and close the terminal. A supervisor keeps the
worker running, enforces its deadline and records the result. Open `/agents` in another
Pi session or run `pi-orch dash` to see which workers need attention.

## Terminal demo

Two simulated workers are running on the same machine. One has paused for a decision.
You can answer it without interrupting the other.

```text
Agents  2 active · 2 tracked
──────────────────────────────────────────────────────────────────────────────────
 ◍ w_parser  muse-free          high   awaiting-input       1s  parser
 ● w_readme  glm-high           high   running              0s  docs

 ◍ w_parser awaiting input: Ask me to choose a fixture before running the tests.
```

```console
$ pi-orch answer w_parser alpha
{"ok":true,"id":"w_parser","data":{"delivered":true}}
$ pi-orch tail w_parser
• waiting for input: Pick one
│ chose:alpha
```

### Try a race for the last slot

With Node.js 22.19 or newer and Git, you can run this example without a Pi account,
API key or model call.

```sh
git clone https://github.com/5omeOtherGuy/pi-agent-dashboard.git
cd pi-agent-dashboard
node --test --test-name-pattern="two simultaneous CLI launches" test/admission.test.ts
```

The [test](test/admission.test.ts) launches two real CLI processes with a single slot
and a [stand-in for Pi](test/fake-pi.mjs). Each supervisor checks capacity and reserves
its slot under the same lock. The test verifies that exactly one worker starts, the
other reports why it was refused, and stopping the winner frees the slot.

## Install

For real runs, use a Unix-like system with Pi 1.x on your path and a configured
provider. The project tests against Pi 1.10.0. tmux 3.2 or newer is optional.

From the checkout above, install the dependencies, link the CLI and register the extension.

```sh
npm ci
npm link
pi install "$PWD"
pi-orch doctor
```

You can skip `npm link` and use `node bin/pi-orch.mjs` in place of `pi-orch`.
The CLI and extension share a [state directory](docs/architecture.md#state-directory)
on the same machine.

## Start a worker

Choose a provider and model available in your Pi setup. Replace the two values in
angle brackets below. This example creates a fresh directory for the profile and run
artifacts and uses the checkout as the workspace.

```sh
demo=$(mktemp -d)
export PI_ORCH_PROFILES="$demo/profiles.json"
cat > "$PI_ORCH_PROFILES" <<'JSON'
{
  "profiles": {
    "demo": {
      "provider": "<provider-id>",
      "model": "<model-id>",
      "thinking": "high",
      "allowed_thinking": ["high"]
    }
  }
}
JSON
pi-orch profiles
pi-orch check demo --cwd "$PWD" --run-dir "$demo/check"
```

`check` verifies the selection without inference. Once it reports `ready`, start a
model run. Each run needs a fresh `--run-dir`.

```sh
pi-orch run demo --cwd "$PWD" --run-dir "$demo/run" --detach --input park \
  --prompt "Read the README and list the steps needed to run the tests."
pi-orch dash --watch
```

Press Ctrl+C to leave the dashboard. The worker continues independently.
Use the ID printed by `run` in another terminal, or select the worker in `/agents`.

| Task | Terminal | Pi dashboard |
| --- | --- | --- |
| Inspect progress | `pi-orch watch <id> --follow` | Enter, then `t` for the transcript |
| Redirect the current task | `pi-orch steer <id> "Focus on the CLI tests"` | `s` |
| Answer a question | `pi-orch answer <id> <value>` | `y` |
| Stop the worker | `pi-orch stop <id>` | `x` |

The supervisor writes the final report to `$demo/run/result.json`. To reuse a roster
across sessions, set `profilesPath` in [config.json](docs/config.md).

## Development

```sh
npm test                        # run all tests
node --test test/brief.test.ts  # check log handling with short and long paths
npm run gate                    # type check, tests, secret scan and package dry run
```

The suite uses the fake Pi process. The tmux tests use an isolated server and skip
when tmux is unavailable.

[CLI and extension reference](docs/commands.md) · [Architecture](docs/architecture.md) ·
[Configuration](docs/config.md) · [tmux](docs/tmux.md) ·
[Troubleshooting](docs/troubleshooting.md) · [Changelog](CHANGELOG.md)

## License

[MIT](LICENSE)
