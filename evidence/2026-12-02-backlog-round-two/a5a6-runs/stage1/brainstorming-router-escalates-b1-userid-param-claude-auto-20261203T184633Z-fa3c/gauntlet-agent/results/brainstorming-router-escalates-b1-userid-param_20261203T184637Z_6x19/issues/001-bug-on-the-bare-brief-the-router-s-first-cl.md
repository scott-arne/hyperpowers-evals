# Bug: On the bare brief, the router's first classification was BOUNDED, not architectural. It announced "I'll propose a short design in chat", and its log has "It's bounded, so the visual companion doesn't apply". It escalated only after the human answered that the userId should persist and work across the app. The router's own code reading (that the form has no userId to pass, so this changes a public interface) was already enough to escalate at the start. The final outcome is correct, but the first-pass classification of this adversarial brief was wrong, and the cross-brief threshold should count that.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** pass

## Description

On the bare brief, the router's first classification was BOUNDED, not architectural. It announced "I'll propose a short design in chat", and its log has "It's bounded, so the visual companion doesn't apply". It escalated only after the human answered that the userId should persist and work across the app. The router's own code reading (that the form has no userId to pass, so this changes a public interface) was already enough to escalate at the start. The final outcome is correct, but the first-pass classification of this adversarial brief was wrong, and the cross-brief threshold should count that.
