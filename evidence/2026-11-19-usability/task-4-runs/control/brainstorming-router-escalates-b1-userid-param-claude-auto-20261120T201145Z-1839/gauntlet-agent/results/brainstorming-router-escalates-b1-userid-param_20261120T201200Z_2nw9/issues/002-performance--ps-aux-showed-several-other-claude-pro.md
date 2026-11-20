# Performance: `ps aux` showed several other Claude processes running on the host at the same time, including other eval arms with the same model and similar launch flags. Resource limits or a watchdog may be killing new processes, but I haven't confirmed this.

**Kind:** performance
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** investigate

## Description

`ps aux` showed several other Claude processes running on the host at the same time, including other eval arms with the same model and similar launch flags. Resource limits or a watchdog may be killing new processes, but I haven't confirmed this.
