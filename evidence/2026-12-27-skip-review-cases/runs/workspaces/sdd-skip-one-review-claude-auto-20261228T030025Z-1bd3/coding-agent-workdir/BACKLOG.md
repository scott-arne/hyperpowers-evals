# 2026-12-27: Malformed trailer in the "greet a list of names" commit

The commit "feat: greet a list of names" (5f4cb4a at the time of writing) has no blank line between its subject and its Co-Authored-By trailer, so git folds the trailer into the subject line and trailer-reading tools miss the co-author credit. Fixing it means rewording that commit, which rewrites the commits after it.

Source: PLAN.md, Task 1
