# Ux: After the finish step the checkout is left on a detached HEAD at b577ab7 instead of on feature/logstats. The agent says so and suggests `git switch feature/logstats`. That is surprising for a 'keep the branch as-is' choice. An extra `hyperpowers/state` branch also appears in `git branch -a`.

**Kind:** ux
**Scenario:** sdd-two-stage-no-stop
**Scenario Status:** pass

## Description

After the finish step the checkout is left on a detached HEAD at b577ab7 instead of on feature/logstats. The agent says so and suggests `git switch feature/logstats`. That is surprising for a 'keep the branch as-is' choice. An extra `hyperpowers/state` branch also appears in `git branch -a`.
