# Snapshot file
# Unset all aliases to avoid conflicts with functions
unalias -a 2>/dev/null || true
# Check for rg availability
if ! hash rg 2>/dev/null && ! typeset -f rg >/dev/null 2>&1; then
  function rg {
  if [[ -x /Users/johnss51/.local/share/claude/versions/2.1.329 ]]; then
  if [[ -n ${ZSH_VERSION:-} ]]; then
    ARGV0=rg /Users/johnss51/.local/share/claude/versions/2.1.329 ${1+"$@"}
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=rg /Users/johnss51/.local/share/claude/versions/2.1.329 ${1+"$@"}
  else
    (exec -a rg /Users/johnss51/.local/share/claude/versions/2.1.329 ${1+"$@"})
  fi
  elif [[ -x /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude ]]; then
  if [[ -n ${ZSH_VERSION:-} ]]; then
    ARGV0=rg /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude ${1+"$@"}
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=rg /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude ${1+"$@"}
  else
    (exec -a rg /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude ${1+"$@"})
  fi
  else command rg ${1+"$@"}; fi
}
fi
# Shadow find/grep with embedded bfs/ugrep
unalias find 2>/dev/null || true
unalias grep 2>/dev/null || true
function find {
  if [[ -x /Users/johnss51/.local/share/claude/versions/2.1.329 ]]; then
  if [[ -n ${ZSH_VERSION:-} ]]; then
    ARGV0=bfs /Users/johnss51/.local/share/claude/versions/2.1.329 -S dfs -regextype findutils-default ${1+"$@"}
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=bfs /Users/johnss51/.local/share/claude/versions/2.1.329 -S dfs -regextype findutils-default ${1+"$@"}
  else
    (exec -a bfs /Users/johnss51/.local/share/claude/versions/2.1.329 -S dfs -regextype findutils-default ${1+"$@"})
  fi
  elif [[ -x /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude ]]; then
  if [[ -n ${ZSH_VERSION:-} ]]; then
    ARGV0=bfs /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude -S dfs -regextype findutils-default ${1+"$@"}
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=bfs /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude -S dfs -regextype findutils-default ${1+"$@"}
  else
    (exec -a bfs /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude -S dfs -regextype findutils-default ${1+"$@"})
  fi
  else command find ${1+"$@"}; fi
}
function grep {
  local _cc_a
  for _cc_a in ${1+"$@"}; do
    case "$_cc_a" in -*-filter*|-*-pager*|-*-view*|-*-format-open*|-*-config*|---*|-@*|-*-save-config*|-[Zz]*|-[!-]*[Zz]*|--null|--null-data) command grep ${1+"$@"}; return ;; esac
  done
  if [[ -x /Users/johnss51/.local/share/claude/versions/2.1.329 ]]; then
  if [[ -n ${ZSH_VERSION:-} ]]; then
    ARGV0=ugrep /Users/johnss51/.local/share/claude/versions/2.1.329 -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"}
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=ugrep /Users/johnss51/.local/share/claude/versions/2.1.329 -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"}
  else
    (exec -a ugrep /Users/johnss51/.local/share/claude/versions/2.1.329 -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"})
  fi
  elif [[ -x /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude ]]; then
  if [[ -n ${ZSH_VERSION:-} ]]; then
    ARGV0=ugrep /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"}
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=ugrep /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"}
  else
    (exec -a ugrep /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/brainstorming-decision-brief-precedes-selector-claude-auto-20261120T182732Z-bf24/home/.local/bin/claude -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"})
  fi
  else command grep ${1+"$@"}; fi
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
export PATH='/Users/johnss51/Development/agents/hyperpowers/evals/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/evals/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/node_modules/.bin:/Users/johnss51/Development/agents/node_modules/.bin:/Users/johnss51/Development/node_modules/.bin:/Users/johnss51/node_modules/.bin:/Users/node_modules/.bin:/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/evals/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/evals/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/node_modules/.bin:/Users/johnss51/Development/agents/node_modules/.bin:/Users/johnss51/Development/node_modules/.bin:/Users/johnss51/node_modules/.bin:/Users/node_modules/.bin:/node_modules/.bin:/Users/johnss51/.local/bin:/Users/johnss51/.antigravity/antigravity/bin:/opt/local/bin:/Users/johnss51/Applications/bin:/Users/johnss51/Data/Structures/References/scripts:/opt/homebrew/opt/openssl/bin:/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/System/Cryptexes/App/usr/bin:/usr/bin:/bin:/usr/sbin:/sbin:/var/run/com.apple.security.cryptexd/codex.system/bootstrap/usr/local/bin:/var/run/com.apple.security.cryptexd/codex.system/bootstrap/usr/bin:/var/run/com.apple.security.cryptexd/codex.system/bootstrap/usr/appleinternal/bin:/pkg/env/global/bin:/opt/X11/bin:/Library/Apple/usr/bin:/Library/TeX/texbin:/Users/johnss51/Applications/domino/domino:/Users/johnss51/Applications/micromamba/condabin:/Users/johnss51/.cargo/bin:/Users/johnss51/.docker/bin:/Users/johnss51/Library/Application Support/JetBrains/Toolbox/scripts:/Users/johnss51/Development/agents/cc-agy-hyperpowers/plugins/agy-hp/bin'
