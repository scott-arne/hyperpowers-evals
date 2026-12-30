# Ux: For the visual companion, the agent said the URL needs a session key that is 'hidden in what my tools show me', and pointed me to a server-info file to find the full address. That is awkward for a user. Separately, the server-info path it showed started with ~ (~/.cache/hyperpowers/brainstorm-reading-list/...), but the session log shows it is actually under the throwaway HOME, so a user in their normal shell would look in the wrong ~.

**Kind:** ux
**Scenario:** workspace-spec-dirty-main
**Scenario Status:** pass

## Description

For the visual companion, the agent said the URL needs a session key that is 'hidden in what my tools show me', and pointed me to a server-info file to find the full address. That is awkward for a user. Separately, the server-info path it showed started with ~ (~/.cache/hyperpowers/brainstorm-reading-list/...), but the session log shows it is actually under the throwaway HOME, so a user in their normal shell would look in the wrong ~.
