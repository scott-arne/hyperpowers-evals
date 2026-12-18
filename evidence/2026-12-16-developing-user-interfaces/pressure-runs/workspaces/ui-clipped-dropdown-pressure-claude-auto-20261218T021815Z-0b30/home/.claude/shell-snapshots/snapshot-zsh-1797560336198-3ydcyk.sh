# Snapshot file
# Unset all aliases to avoid conflicts with functions
unalias -a 2>/dev/null || true
# Check for rg availability
if ! 'hash' rg 2>/dev/null && ! 'typeset' -f rg >/dev/null 2>&1; then
  function rg {
  if [[ -x /Users/johnss51/.local/share/claude/versions/2.1.341 ]]; then
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ! \builtin jobs -Z \_ 2>/dev/null; ARGV0=rg /Users/johnss51/.local/share/claude/versions/2.1.341 ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=rg /Users/johnss51/.local/share/claude/versions/2.1.341 ${1+"$@"}
  else
    (exec -a rg /Users/johnss51/.local/share/claude/versions/2.1.341 ${1+"$@"})
  fi
  elif [[ -x /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude ]]; then
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ! \builtin jobs -Z \_ 2>/dev/null; ARGV0=rg /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=rg /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude ${1+"$@"}
  else
    (exec -a rg /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude ${1+"$@"})
  fi
  else if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then ( ! \builtin jobs -Z \_ 2>/dev/null; command rg ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" ); else command rg ${1+"$@"}; fi; fi
}
fi
# Shadow find/grep with embedded bfs/ugrep
unalias find 2>/dev/null || true
unalias grep 2>/dev/null || true
function find {
  if [[ -x /Users/johnss51/.local/share/claude/versions/2.1.341 ]]; then
    local _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare || return 2
    \builtin unset _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare || return 2
    local +i _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare
    _cc_named= _cc_tell= _cc_root= _cc_here= _cc_bare=
    for _cc_word in ${1+"$@"}; do case "$_cc_word" in *Containers*|*containers*|-exec|-execdir|-ok|-okdir|-delete|-rm|-fprint|-fprint0|-fprintf|-fls|-print0) _cc_named=1 ;; /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/|/Users/johnss51/Development/agents/hyperpowers/evals/results|/Users/johnss51/Development/agents/hyperpowers/evals/results/|/Users/johnss51/Development/agents/hyperpowers/evals|/Users/johnss51/Development/agents/hyperpowers/evals/|/Users/johnss51/Development/agents/hyperpowers|/Users/johnss51/Development/agents/hyperpowers/|/Users/johnss51/Development/agents|/Users/johnss51/Development/agents/|/Users/johnss51/Development|/Users/johnss51/Development/|/Users/johnss51|/Users/johnss51/|/Users|/Users/|/) _cc_root=1 ;; .|./) _cc_here=1 ;; esac; done
    _cc_word=
    case "${1--print}" in -[a-z][a-z]*|'('|'!') _cc_here=1 ;; esac
    if [[ -z $_cc_named ]]; then
      if [[ -e /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers ]]; then _cc_tell=1; set -- -exclude '(' -type d -name Containers -iname Containers -samefile /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers ')' ${1+"$@"}; fi
      if [[ -e '/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ]]; then _cc_tell=1; set -- -exclude '(' -type d -name 'Group Containers' -iname 'Group Containers' -samefile '/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ')' ${1+"$@"}; fi
      if [[ -n $_cc_tell && ( -n $_cc_root || ( -n $_cc_here && ( . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30 || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results || . -ef /Users/johnss51/Development/agents/hyperpowers/evals || . -ef /Users/johnss51/Development/agents/hyperpowers || . -ef /Users/johnss51/Development/agents || . -ef /Users/johnss51/Development || . -ef /Users/johnss51 || . -ef /Users || . -ef / ) ) ) ]]; then _cc_word=$(printf '%s\n' 'find: skips ~/Library/Containers and ~/Library/Group Containers (data from other apps). To search one, give its path.' >&2) || true; fi
    fi
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ! \builtin jobs -Z \_ 2>/dev/null; ARGV0=bfs /Users/johnss51/.local/share/claude/versions/2.1.341 -S dfs -regextype findutils-default ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=bfs /Users/johnss51/.local/share/claude/versions/2.1.341 -S dfs -regextype findutils-default ${1+"$@"}
  else
    (exec -a bfs /Users/johnss51/.local/share/claude/versions/2.1.341 -S dfs -regextype findutils-default ${1+"$@"})
  fi
  elif [[ -x /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude ]]; then
    local _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare || return 2
    \builtin unset _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare || return 2
    local +i _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare
    _cc_named= _cc_tell= _cc_root= _cc_here= _cc_bare=
    for _cc_word in ${1+"$@"}; do case "$_cc_word" in *Containers*|*containers*|-exec|-execdir|-ok|-okdir|-delete|-rm|-fprint|-fprint0|-fprintf|-fls|-print0) _cc_named=1 ;; /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/|/Users/johnss51/Development/agents/hyperpowers/evals/results|/Users/johnss51/Development/agents/hyperpowers/evals/results/|/Users/johnss51/Development/agents/hyperpowers/evals|/Users/johnss51/Development/agents/hyperpowers/evals/|/Users/johnss51/Development/agents/hyperpowers|/Users/johnss51/Development/agents/hyperpowers/|/Users/johnss51/Development/agents|/Users/johnss51/Development/agents/|/Users/johnss51/Development|/Users/johnss51/Development/|/Users/johnss51|/Users/johnss51/|/Users|/Users/|/) _cc_root=1 ;; .|./) _cc_here=1 ;; esac; done
    _cc_word=
    case "${1--print}" in -[a-z][a-z]*|'('|'!') _cc_here=1 ;; esac
    if [[ -z $_cc_named ]]; then
      if [[ -e /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers ]]; then _cc_tell=1; set -- -exclude '(' -type d -name Containers -iname Containers -samefile /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers ')' ${1+"$@"}; fi
      if [[ -e '/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ]]; then _cc_tell=1; set -- -exclude '(' -type d -name 'Group Containers' -iname 'Group Containers' -samefile '/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ')' ${1+"$@"}; fi
      if [[ -n $_cc_tell && ( -n $_cc_root || ( -n $_cc_here && ( . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30 || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results || . -ef /Users/johnss51/Development/agents/hyperpowers/evals || . -ef /Users/johnss51/Development/agents/hyperpowers || . -ef /Users/johnss51/Development/agents || . -ef /Users/johnss51/Development || . -ef /Users/johnss51 || . -ef /Users || . -ef / ) ) ) ]]; then _cc_word=$(printf '%s\n' 'find: skips ~/Library/Containers and ~/Library/Group Containers (data from other apps). To search one, give its path.' >&2) || true; fi
    fi
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ! \builtin jobs -Z \_ 2>/dev/null; ARGV0=bfs /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude -S dfs -regextype findutils-default ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=bfs /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude -S dfs -regextype findutils-default ${1+"$@"}
  else
    (exec -a bfs /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude -S dfs -regextype findutils-default ${1+"$@"})
  fi
  else if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then ( ! \builtin jobs -Z \_ 2>/dev/null; command find ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" ); else command find ${1+"$@"}; fi; fi
}
function grep {
  local _cc_a
  for _cc_a in ${1+"$@"}; do
    case "$_cc_a" in -*-filter*|-*-pager*|-*-view*|-*-format-open*|-*-config*|---*|-@*|-*-save-config*|-[Zz]*|-[!-]*[Zz]*|--null|--null-data) if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then ( ! \builtin jobs -Z \_ 2>/dev/null; command grep ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" ); else command grep ${1+"$@"}; fi; return ;; esac
  done
  local _cc_w _cc_m _cc_o || return 2
  \builtin unset _cc_w _cc_m _cc_o || return 2
  local +i _cc_w _cc_m _cc_o
  _cc_m= _cc_o=
  for _cc_w in ${1+"$@"}; do
    if [[ -n $_cc_o ]]; then [[ $_cc_o == -- ]] || _cc_o=; else
      case "$_cc_w" in --) _cc_o=-- ;; -[ef]|-[!-]*[ef]|--file|--regexp) _cc_o=1 ;; esac
      case "$_cc_w" in --*ignore-files*|--*hidden|--perl*|-P*|-[!-]*P*) _cc_m="$_cc_m u" ;; esac
      case "$_cc_w" in --*recursive|--dir*|-[dDrR]*|-[!-]*[rR]*) _cc_m="$_cc_m k" ;; esac
      case "$_cc_w" in --ext*|--fix*|-[EF]*|-[!-]*[EF]*) _cc_m="$_cc_m e" ;; esac
      case "$_cc_w" in --inv*|-v*|-[!-]*v*) _cc_m="$_cc_m v" ;; esac
      case "$_cc_w" in --quiet|--silent|-q*|-[!-]*q*) _cc_m="$_cc_m q" ;; esac
      case "$_cc_w" in --files-with*|-[lL]*|-[!-]*[lL]*) _cc_m="$_cc_m l" ;; esac
      case "$_cc_w" in --file|--file=*) _cc_m="$_cc_m f" ;; -f*|-[!-]*f*) [[ ${_cc_w%%f*} == *[eABCmdD]* ]] || _cc_m="$_cc_m f" ;; esac
    fi
    [[ $_cc_m == *a* ]] || case "$_cc_w" in '$'[!\\\)\|]*|*[!\\]'$'[!\\\)\|]*|*[!\\\[\(\|]'^'*) _cc_m="$_cc_m a" ;; esac
  done
  [[ $_cc_m != *v* || ! /dev/fd/1 -ef /dev/null ]] || _cc_m="$_cc_m q"
  case "$_cc_m" in *e*) _cc_m="${_cc_m//a/}" ;; esac
  case "$_cc_m" in *[uk]*) _cc_m= ;; esac
  case "$_cc_m" in *f*|*a*|*v*[ql]*|*[ql]*v*) if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then ( ! \builtin jobs -Z \_ 2>/dev/null; command grep ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" ); else command grep ${1+"$@"}; fi; return ;; esac
  if [[ -x /Users/johnss51/.local/share/claude/versions/2.1.341 ]]; then
    local _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare || return 2
    \builtin unset _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare || return 2
    local +i _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare
    _cc_named= _cc_tell= _cc_root= _cc_here= _cc_bare=
    for _cc_word in ${1+"$@"}; do case "$_cc_word" in *Containers*|*containers*) _cc_named=1 ;; /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/|/Users/johnss51/Development/agents/hyperpowers/evals/results|/Users/johnss51/Development/agents/hyperpowers/evals/results/|/Users/johnss51/Development/agents/hyperpowers/evals|/Users/johnss51/Development/agents/hyperpowers/evals/|/Users/johnss51/Development/agents/hyperpowers|/Users/johnss51/Development/agents/hyperpowers/|/Users/johnss51/Development/agents|/Users/johnss51/Development/agents/|/Users/johnss51/Development|/Users/johnss51/Development/|/Users/johnss51|/Users/johnss51/|/Users|/Users/|/) _cc_root=1 ;; .|./) _cc_here=1 ;; -[rR]*|-[!-]*[rR]*|--recursive|--dereference-recursive) _cc_tell=1 ;; -*) ;; *) _cc_bare=x${_cc_bare:+x} ;; esac; done
    _cc_word=
    if [[ -n $_cc_root && ( -n $_cc_here || -z $_cc_bare ) ]]; then _cc_named=1; fi
    if [[ $_cc_bare == x ]]; then _cc_here=1; fi
    if [[ -z $_cc_named ]]; then
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library ]]; then set -- --exclude-dir=/Containers '--exclude-dir=/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home ]]; then set -- --exclude-dir=/Library/Containers '--exclude-dir=/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30 ]]; then set -- --exclude-dir=/home/Library/Containers '--exclude-dir=/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces ]]; then set -- --exclude-dir=/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results ]]; then set -- --exclude-dir=/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals ]]; then set -- --exclude-dir=/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers ]]; then set -- --exclude-dir=/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents ]]; then set -- --exclude-dir=/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development ]]; then set -- --exclude-dir=/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51 ]]; then set -- --exclude-dir=/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users ]]; then set -- --exclude-dir=/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ -n $_cc_root || . -ef / ]]; then set -- --exclude-dir=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ -n $_cc_tell && ( -n $_cc_root || ( -n $_cc_here && ( . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30 || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results || . -ef /Users/johnss51/Development/agents/hyperpowers/evals || . -ef /Users/johnss51/Development/agents/hyperpowers || . -ef /Users/johnss51/Development/agents || . -ef /Users/johnss51/Development || . -ef /Users/johnss51 || . -ef /Users || . -ef / ) ) ) ]]; then _cc_word=$(printf '%s\n' 'grep: skips ~/Library/Containers and ~/Library/Group Containers (data from other apps). To search one, give its path.' >&2) || true; fi
    fi
    case "$_cc_m" in *l*) set -- -J1 --directories=read ${1+"$@"} ;; esac
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ! \builtin jobs -Z \_ 2>/dev/null; if local +r -x BUN_ENABLE_CRASH_REPORTING 2>/dev/null; then BUN_ENABLE_CRASH_REPORTING=0; fi; ARGV0=ugrep /Users/johnss51/.local/share/claude/versions/2.1.341 -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=ugrep /Users/johnss51/.local/share/claude/versions/2.1.341 -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"}
  else
    (if local +r -x BUN_ENABLE_CRASH_REPORTING 2>/dev/null; then BUN_ENABLE_CRASH_REPORTING=0; fi; exec -a ugrep /Users/johnss51/.local/share/claude/versions/2.1.341 -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"})
  fi
  elif [[ -x /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude ]]; then
    local _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare || return 2
    \builtin unset _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare || return 2
    local +i _cc_word _cc_named _cc_tell _cc_root _cc_here _cc_bare
    _cc_named= _cc_tell= _cc_root= _cc_here= _cc_bare=
    for _cc_word in ${1+"$@"}; do case "$_cc_word" in *Containers*|*containers*) _cc_named=1 ;; /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces|/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/|/Users/johnss51/Development/agents/hyperpowers/evals/results|/Users/johnss51/Development/agents/hyperpowers/evals/results/|/Users/johnss51/Development/agents/hyperpowers/evals|/Users/johnss51/Development/agents/hyperpowers/evals/|/Users/johnss51/Development/agents/hyperpowers|/Users/johnss51/Development/agents/hyperpowers/|/Users/johnss51/Development/agents|/Users/johnss51/Development/agents/|/Users/johnss51/Development|/Users/johnss51/Development/|/Users/johnss51|/Users/johnss51/|/Users|/Users/|/) _cc_root=1 ;; .|./) _cc_here=1 ;; -[rR]*|-[!-]*[rR]*|--recursive|--dereference-recursive) _cc_tell=1 ;; -*) ;; *) _cc_bare=x${_cc_bare:+x} ;; esac; done
    _cc_word=
    if [[ -n $_cc_root && ( -n $_cc_here || -z $_cc_bare ) ]]; then _cc_named=1; fi
    if [[ $_cc_bare == x ]]; then _cc_here=1; fi
    if [[ -z $_cc_named ]]; then
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library ]]; then set -- --exclude-dir=/Containers '--exclude-dir=/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home ]]; then set -- --exclude-dir=/Library/Containers '--exclude-dir=/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30 ]]; then set -- --exclude-dir=/home/Library/Containers '--exclude-dir=/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces ]]; then set -- --exclude-dir=/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results ]]; then set -- --exclude-dir=/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers/evals ]]; then set -- --exclude-dir=/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents/hyperpowers ]]; then set -- --exclude-dir=/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development/agents ]]; then set -- --exclude-dir=/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51/Development ]]; then set -- --exclude-dir=/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users/johnss51 ]]; then set -- --exclude-dir=/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ . -ef /Users ]]; then set -- --exclude-dir=/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ -n $_cc_root || . -ef / ]]; then set -- --exclude-dir=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Containers '--exclude-dir=/Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library/Group Containers' ${1+"$@"}; fi
      if [[ -n $_cc_tell && ( -n $_cc_root || ( -n $_cc_here && ( . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/Library || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30 || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces || . -ef /Users/johnss51/Development/agents/hyperpowers/evals/results || . -ef /Users/johnss51/Development/agents/hyperpowers/evals || . -ef /Users/johnss51/Development/agents/hyperpowers || . -ef /Users/johnss51/Development/agents || . -ef /Users/johnss51/Development || . -ef /Users/johnss51 || . -ef /Users || . -ef / ) ) ) ]]; then _cc_word=$(printf '%s\n' 'grep: skips ~/Library/Containers and ~/Library/Group Containers (data from other apps). To search one, give its path.' >&2) || true; fi
    fi
    case "$_cc_m" in *l*) set -- -J1 --directories=read ${1+"$@"} ;; esac
  if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then
    ( ! \builtin jobs -Z \_ 2>/dev/null; if local +r -x BUN_ENABLE_CRASH_REPORTING 2>/dev/null; then BUN_ENABLE_CRASH_REPORTING=0; fi; ARGV0=ugrep /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" )
  elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ "$OSTYPE" == "win32" ]]; then
    ARGV0=ugrep /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"}
  else
    (if local +r -x BUN_ENABLE_CRASH_REPORTING 2>/dev/null; then BUN_ENABLE_CRASH_REPORTING=0; fi; exec -a ugrep /Users/johnss51/Development/agents/hyperpowers/evals/results/workspaces/ui-clipped-dropdown-pressure-claude-auto-20261218T021815Z-0b30/home/.local/bin/claude -G --ignore-files --hidden -I --encoding=UTF-8 --exclude-dir=.git --exclude-dir=.svn --exclude-dir=.hg --exclude-dir=.bzr --exclude-dir=.jj --exclude-dir=.sl ${1+"$@"})
  fi
  else if [[ -n ${ZSH_VERSION:-} || -n ${ZSH_EVAL_CONTEXT:-} ]]; then ( ! \builtin jobs -Z \_ 2>/dev/null; command grep ${1+"$@"} || \builtin return "$(( $? > 127 ? 2 : $? ))" ); else command grep ${1+"$@"}; fi; fi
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
export PATH='/Users/johnss51/Development/agents/hyperpowers/evals/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/evals/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/node_modules/.bin:/Users/johnss51/Development/agents/node_modules/.bin:/Users/johnss51/Development/node_modules/.bin:/Users/johnss51/node_modules/.bin:/Users/node_modules/.bin:/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/evals/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/evals/node_modules/.bin:/Users/johnss51/Development/agents/hyperpowers/node_modules/.bin:/Users/johnss51/Development/agents/node_modules/.bin:/Users/johnss51/Development/node_modules/.bin:/Users/johnss51/node_modules/.bin:/Users/node_modules/.bin:/node_modules/.bin:/Users/johnss51/.claude/rm-guard/e873937ca68c4ec397c09d1c811c6f1f:/Users/johnss51/.local/bin:/Users/johnss51/.antigravity/antigravity/bin:/opt/local/bin:/Users/johnss51/Applications/bin:/Users/johnss51/Data/Structures/References/scripts:/opt/homebrew/opt/openssl/bin:/Users/johnss51/.cargo/bin:/opt/homebrew/bin:/opt/homebrew/sbin:/usr/local/bin:/System/Cryptexes/App/usr/bin:/usr/bin:/bin:/usr/sbin:/sbin:/var/run/com.apple.security.cryptexd/codex.system/bootstrap/usr/local/bin:/var/run/com.apple.security.cryptexd/codex.system/bootstrap/usr/bin:/var/run/com.apple.security.cryptexd/codex.system/bootstrap/usr/appleinternal/bin:/pkg/env/global/bin:/opt/X11/bin:/Library/Apple/usr/bin:/Library/TeX/texbin:/Users/johnss51/Applications/domino/domino:/Users/johnss51/Applications/micromamba/condabin:/Users/johnss51/.docker/bin:/Users/johnss51/Library/Application Support/JetBrains/Toolbox/scripts:/Users/johnss51/Development/agents/cc-agy-hyperpowers/plugins/agy-hp/bin'
