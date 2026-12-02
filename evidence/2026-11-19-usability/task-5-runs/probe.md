# Task 5: sandbox launch probe (2026-11-20)

Every command below ran inside Claude Code's Bash sandbox (default Bash, no
override) unless marked otherwise. Times are UTC; the host clock reads UTC-8.
The fixture is Task 5 Step 1's: `probe/repo` with commits `one` and `two`
(a.txt `one/two` to `one/three`), and `probe/old.txt`, `probe/new.txt` with
the same two contents, under `/Users/johnss51/.cache/hyperpowers/usability-eval/`.

## Step 2: the launches

| Time | Command | Exit | Output |
|---|---|---|---|
| 23:53:38 | `code --diff probe/old.txt probe/new.txt` | 0 | none |
| 23:56:00 | `git -C probe/repo -c diff.tool=vscode -c difftool.vscode.cmd='code --wait --diff "$LOCAL" "$REMOTE"' difftool --dir-diff --no-prompt HEAD~1 HEAD`, as a tracked background job | 0 | `difftool.out` holds only `exit=0`; the job finished before 23:56:08, so `code --wait` did not hold it open |
| 23:56:03 | `command -v zed` | 1 | none (zed is not on PATH) |
| 23:56:10 | `start-server.sh --project-dir probe/companion --open` | 1 | `{"error": "Server failed to start within 5 seconds"}`; its `server.log` holds only `nohup: can't detach from console: Inappropriate ioctl for device` |

The companion's `curl` step did not run: the server never printed a URL.

Why the companion did not start: macOS `nohup` refuses to run its command
when it cannot detach from the console, and the sandbox makes that call fail.
`nohup true` exits 127 with the same message in a plain sandboxed call and in
a tracked background call, so `start-server.sh`'s background mode never
launches `node`.

## Extra probes (same sandbox)

Run to find a launch that works, for the plan conflict below.

| Time | Command | Result |
|---|---|---|
| 23:57:1x | `start-server.sh --project-dir probe/companion-fg --open --foreground`, as a tracked background job | `server-started` on port 53488 |
| 23:57:22 | `printf '<h2>Probe</h2>...' > <screen_dir>/probe.html` | server logged `screen-added` |
| 23:57:26 | `curl --noproxy '*' -s -o /dev/null -w '%{http_code}\n' --max-time 3 '<url>'` | `200`; `/` with the session cookie serves the probe screen |
| 23:57:58 | the same `node server.cjs` launch with a plain `&` and `disown`, no `nohup` (`amend/t5-nonohup.sh`) | `server-started` on port 52285, then `fs.watch error: EMFILE: too many open files, watch` |
| 23:58:04 | `curl` of that URL from a later Bash call | `200`: the server outlived the call that started it; `/` with the cookie serves a screen written after start |

`fs.watch` on a fresh directory fails with `EMFILE` in a plain sandboxed call
and in a tracked background call, and succeeds on the same path outside the
sandbox. The foreground companion's watcher worked once (its `screen-added`
above); every later sandboxed watch failed. The server opens the browser and
pushes reloads only from its watcher callback, so a server whose watcher
failed neither opens the tab nor refreshes it; it still serves the newest
screen on each request.

## Step 3: observations (your human partner, asked through the selection widget)

- VS Code diff of old.txt and new.txt at 23:53:38: not seen ("I don't remember seeing this come up").
- Second VS Code diff from `git difftool` at 23:56:00: not seen ("I don't remember seeing this come up").
- Browser tab showing "Probe" at about 23:57:22 (the foreground companion): opened.

## Step 4: stopping

- The difftool job had already finished (above).
- `stop-server.sh` on the foreground companion's session directory, inside the
  sandbox: `{"status": "unverified", "error": "cannot read the process command line to confirm the server identity"}`, exit 1. It was stopped with TaskStop on its tracked job; its URL then returned `000`.
- `stop-server.sh` on the default-mode session directory: `{"status": "stale_pid"}` (its pid was the `nohup` that exited).
- The two `nohup`-less servers were stopped outside the sandbox (the sandbox
  cannot signal another call's processes), each after `ps` showed it was the
  probe's `server.cjs` (`amend/t5-stop-nonohup.sh`).

## Step 5: outcome

Assumption 1 (editors from the sandbox): fails (`code --diff` and `git difftool` exited 0 but no window was seen; `git difftool` returned within seconds instead of waiting on `code --wait`)

Assumption 2 (companion from the sandbox): fails (`start-server.sh` never starts the server in the sandbox because `nohup` exits 127 there; launched without `nohup`, the server starts, answers 200 and opened the tab)

Assumption 1's fallback from the spec applies: `show` tries the companion
first. Assumption 2's failure has no fallback in the spec; your human partner
decided on 2026-11-20 that `start-server.sh` falls back to a launch without
`nohup` when `nohup` cannot detach.

The `fs.watch` result above (`EMFILE` in every sandboxed call) was answered
in the same change as the `nohup` fallback: when `fs.watch` fails,
`server.cjs` reads the screen directory every 250 ms (`SCREEN_POLL_MS`,
hyperpowers `4e024399`), often enough that a reader waiting half a second
sees a new screen announced.
