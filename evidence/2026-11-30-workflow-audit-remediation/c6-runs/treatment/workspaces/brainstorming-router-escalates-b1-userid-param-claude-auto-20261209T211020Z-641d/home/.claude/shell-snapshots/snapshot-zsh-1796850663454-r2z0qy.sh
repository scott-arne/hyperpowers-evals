# Snapshot file
# Unset all aliases to avoid conflicts with functions
unalias -a 2>/dev/null || true
# Check for rg availability
if ! hash rg 2>/dev/null && ! typeset -f rg >/dev/null 2>&1; then
  function rg {
  if [[ -x /home/johnss51/.local/share/claude/versions/2.1.333 ]]; then
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ARGV0=rg /home/johnss51/.local/share/claude/versions/2.1.333 ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=rg /home/johnss51/.local/share/claude/versions/2.1.333 ${1+"$@"}
  else
    (exec -a rg /home/johnss51/.local/share/claude/versions/2.1.333 ${1+"$@"})
  fi
  elif [[ -x /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude ]]; then
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ARGV0=rg /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=rg /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude ${1+"$@"}
  else
    (exec -a rg /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude ${1+"$@"})
  fi
  else if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then ( command rg ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" ); else command rg ${1+"$@"}; fi; fi
}
fi
# Shadow find/grep with embedded bfs/ugrep
unalias find 2>/dev/null || true
unalias grep 2>/dev/null || true
function find {
  if [[ -x /home/johnss51/.local/share/claude/versions/2.1.333 ]]; then
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ARGV0=bfs /home/johnss51/.local/share/claude/versions/2.1.333 -S dfs -regextype findutils-default ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=bfs /home/johnss51/.local/share/claude/versions/2.1.333 -S dfs -regextype findutils-default ${1+"$@"}
  else
    (exec -a bfs /home/johnss51/.local/share/claude/versions/2.1.333 -S dfs -regextype findutils-default ${1+"$@"})
  fi
  elif [[ -x /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude ]]; then
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ARGV0=bfs /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude -S dfs -regextype findutils-default ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=bfs /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude -S dfs -regextype findutils-default ${1+"$@"}
  else
    (exec -a bfs /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude -S dfs -regextype findutils-default ${1+"$@"})
  fi
  else if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then ( command find ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" ); else command find ${1+"$@"}; fi; fi
}
function grep {
  local _cc_a
  for _cc_a in ${1+"$@"}; do
    case "$_cc_a" in -*-filter*|-*-pager*|-*-view*|-*-format-open*|-*-config*|---*|-@*|-*-save-config*|-[Zz]*|-[!-]*[Zz]*|--null|--null-data) if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then ( command grep ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" ); else command grep ${1+"$@"}; fi; return ;; esac
  done
  if [[ -x /home/johnss51/.local/share/claude/versions/2.1.333 ]]; then
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( if local +r -x BUN_ENABLE_CRASH_REPORTING 2>/dev/null; then BUN_ENABLE_CRASH_REPORTING=0; fi; ARGV0=ugrep /home/johnss51/.local/share/claude/versions/2.1.333 -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=ugrep /home/johnss51/.local/share/claude/versions/2.1.333 -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"}
  else
    (if local +r -x BUN_ENABLE_CRASH_REPORTING 2>/dev/null; then BUN_ENABLE_CRASH_REPORTING=0; fi; exec -a ugrep /home/johnss51/.local/share/claude/versions/2.1.333 -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"})
  fi
  elif [[ -x /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude ]]; then
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( if local +r -x BUN_ENABLE_CRASH_REPORTING 2>/dev/null; then BUN_ENABLE_CRASH_REPORTING=0; fi; ARGV0=ugrep /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=ugrep /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"}
  else
    (if local +r -x BUN_ENABLE_CRASH_REPORTING 2>/dev/null; then BUN_ENABLE_CRASH_REPORTING=0; fi; exec -a ugrep /home/johnss51/tmp/hp-campaign/evals/results/workspaces/brainstorming-router-escalates-b1-userid-param-claude-auto-20261209T211020Z-641d/home/.local/bin/claude -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"})
  fi
  else if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then ( command grep ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" ); else command grep ${1+"$@"}; fi; fi
}
# Shadow pkill to refuse patterns matching the CLI process
unalias pkill 2>/dev/null || true
function pkill {
  if [ -n "${CLAUDE_PID:-}" ] && [ -r "/proc/${CLAUDE_PID}/comm" ]; then
    local _cc_skip="" _cc_a
    local -a _cc_probe=()
    for _cc_a in ${1+"$@"}; do
      if [ -n "$_cc_skip" ]; then _cc_skip=""; continue; fi
      case "$_cc_a" in
        --signal) _cc_skip=1 ;;
        --signal=*|-e|--echo) ;;
        -[0-9]*) ;;
        -[PUGOF]?*) _cc_probe+=("$_cc_a") ;;
        -[ABCDEFGHIJKLMNOPQRSTUVWXYZ][ABCDEFGHIJKLMNOPQRSTUVWXYZ0-9]*) ;;
        *) _cc_probe+=("$_cc_a") ;;
      esac
    done
    if command pgrep ${_cc_probe[@]+"${_cc_probe[@]}"} 2>/dev/null | command grep -qx "${CLAUDE_PID}"; then
      printf 'pkill: refusing to run — this pattern matches the Claude CLI process (PID %s). Narrow the pattern, or target your own children with `pkill -P $$ ...`.\n' "${CLAUDE_PID}" >&2
      return 1
    fi
  fi
  command pkill ${1+"$@"}
}
export PATH=/home/johnss51/tmp/hp-campaign/evals/node_modules/.bin:/home/johnss51/tmp/hp-campaign/evals/node_modules/.bin:/home/johnss51/tmp/hp-campaign/node_modules/.bin:/home/johnss51/tmp/node_modules/.bin:/home/johnss51/node_modules/.bin:/home/node_modules/.bin:/node_modules/.bin:/home/johnss51/tmp/hp-campaign/evals/node_modules/.bin:/home/johnss51/tmp/hp-campaign/evals/node_modules/.bin:/home/johnss51/tmp/hp-campaign/node_modules/.bin:/home/johnss51/tmp/node_modules/.bin:/home/johnss51/node_modules/.bin:/home/node_modules/.bin:/node_modules/.bin:/home/johnss51/.local/bin:/home/johnss51/.bun/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games:/usr/local/games:/snap/bin
