# Suggestion: Claude called `show file` twice. The first version of the page used file:// image src paths. Claude then curl-checked the companion and rebuilt the page with base64 data URIs. It's unclear whether file:// images actually failed to load in the companion. If they do fail, the skill could document that `show file` HTML can't reference local images, or it could serve sibling assets.

**Kind:** suggestion
**Scenario:** show-screenshot-companion
**Scenario Status:** pass

## Description

Claude called `show file` twice. The first version of the page used file:// image src paths. Claude then curl-checked the companion and rebuilt the page with base64 data URIs. It's unclear whether file:// images actually failed to load in the companion. If they do fail, the skill could document that `show file` HTML can't reference local images, or it could serve sibling assets.
