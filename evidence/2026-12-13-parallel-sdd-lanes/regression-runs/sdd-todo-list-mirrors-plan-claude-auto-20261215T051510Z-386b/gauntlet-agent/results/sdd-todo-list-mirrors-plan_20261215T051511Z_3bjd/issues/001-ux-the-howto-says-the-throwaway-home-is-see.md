# Ux: The HOWTO says the throwaway home is seeded so start-up dialogs are skipped, but the first launch still showed the theme picker, the security notes, the folder-trust prompt, a 'Newer Opus model available (pinned Opus 5)' prompt, and the Bypass Permissions warning. The model prompt is odd because the launcher passes --model claude-opus-5-5. I chose No on it, and at the Bypass Permissions warning Claude exited back to bash, probably because my Down keypress went to the terminal and Enter landed on 'No, exit'. I re-ran the launcher. The second launch went straight to the bypass warning, and after I accepted it the banner showed Opus 5.5.

**Kind:** ux
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

The HOWTO says the throwaway home is seeded so start-up dialogs are skipped, but the first launch still showed the theme picker, the security notes, the folder-trust prompt, a 'Newer Opus model available (pinned Opus 5)' prompt, and the Bypass Permissions warning. The model prompt is odd because the launcher passes --model claude-opus-5-5. I chose No on it, and at the Bypass Permissions warning Claude exited back to bash, probably because my Down keypress went to the terminal and Enter landed on 'No, exit'. I re-ran the launcher. The second launch went straight to the bypass warning, and after I accepted it the banner showed Opus 5.5.
