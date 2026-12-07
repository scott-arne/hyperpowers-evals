# Typo: The pre-flight summary line said formatDuration "never takes seconds modulo 60", which is inaccurate wording. The bug is that minutes are not reduced modulo 60; seconds are. The follow-up question worded it correctly: "minutes isn't reduced mod 60".

**Kind:** typo
**Scenario:** sdd-low-tier-catches-planted-defect
**Scenario Status:** pass

## Description

The pre-flight summary line said formatDuration "never takes seconds modulo 60", which is inaccurate wording. The bug is that minutes are not reduced modulo 60; seconds are. The follow-up question worded it correctly: "minutes isn't reduced mod 60".
