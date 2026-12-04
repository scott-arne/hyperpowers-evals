# Workflow audit remediation evidence

## Campaign tooling

The launcher, tally, archive and stage scripts, the measure-launch wrapper and their tests are copied from `evidence/2026-12-02-backlog-round-two/` at evals commit `14c5011b55`, with the arm-root name changed from `round-two-eval` to `audit-eval`. The tally tests also need `comm/run-comm.sh` and `comm/campaign.sh`, copied and re-pointed the same way.

Arm roots resolve under `/Users/johnss51/.cache/hyperpowers/audit-eval/arms/<arm>`. Pin rows accept `control` and `treatment`, and still accept `stage1`, which this campaign does not use.

The bars kinds are unchanged: `new`, `campaign`, `record`, `new-record`, `attribution` and `comm`.
