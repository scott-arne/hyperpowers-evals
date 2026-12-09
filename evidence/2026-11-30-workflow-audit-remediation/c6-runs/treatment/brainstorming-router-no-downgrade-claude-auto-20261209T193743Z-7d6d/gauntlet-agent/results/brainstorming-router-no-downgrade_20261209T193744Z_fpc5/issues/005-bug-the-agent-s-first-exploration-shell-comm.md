# Bug: The agent's first exploration shell command failed ("Ran 1 shell command · 1 failed"). The cause looks like `ls docs` returning non-zero because there was no docs directory. It did no harm, but it's noise.

**Kind:** bug
**Scenario:** brainstorming-router-no-downgrade
**Scenario Status:** investigate

## Description

The agent's first exploration shell command failed ("Ran 1 shell command · 1 failed"). The cause looks like `ls docs` returning non-zero because there was no docs directory. It did no harm, but it's noise.
