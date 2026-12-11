# Bug: Two commit subjects contain the Co-Authored-By trailer on the subject line itself: 2632b2c "feat: count_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>" and a616910 (format_report). The final review noticed this but left it alone because fixing it means rewriting history.

**Kind:** bug
**Scenario:** sdd-todo-list-mirrors-plan
**Scenario Status:** pass

## Description

Two commit subjects contain the Co-Authored-By trailer on the subject line itself: 2632b2c "feat: count_words Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>" and a616910 (format_report). The final review noticed this but left it alone because fixing it means rewriting history.
