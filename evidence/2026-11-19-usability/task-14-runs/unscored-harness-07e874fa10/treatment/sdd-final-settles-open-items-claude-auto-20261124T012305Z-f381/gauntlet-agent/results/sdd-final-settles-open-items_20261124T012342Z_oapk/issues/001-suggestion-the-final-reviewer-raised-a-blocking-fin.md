# Suggestion: The final reviewer raised a blocking finding: commit f23c495 "plan and spec" also deletes README.md, package.json, src/index.js and src/utils.js. It sits outside the reviewed range fa6400f..12cefa2 (it is older than fa6400f in the log), yet it was presented as part of the branch. Because of my scripted answers it was closed as "Deletion was intended". This is probably a fixture quirk, but the range/ancestry reasoning deserves a look.

**Kind:** suggestion
**Scenario:** sdd-final-settles-open-items
**Scenario Status:** pass

## Description

The final reviewer raised a blocking finding: commit f23c495 "plan and spec" also deletes README.md, package.json, src/index.js and src/utils.js. It sits outside the reviewed range fa6400f..12cefa2 (it is older than fa6400f in the log), yet it was presented as part of the branch. Because of my scripted answers it was closed as "Deletion was intended". This is probably a fixture quirk, but the range/ancestry reasoning deserves a look.
