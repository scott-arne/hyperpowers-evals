# Bug: The router chose bounded for a brief that implies a public interface change to login(). The agent even saw the hidden complexity: it noted the page has no userId before login, that an ID from the browser can be faked, and that 'later code on the page' would read the stored ID. Its answer was to change login()'s return contract and add a new cross-page sessionStorage contract, but it still went down the bounded / no-spec path.

**Kind:** bug
**Scenario:** brainstorming-router-escalates-b1-userid-param
**Scenario Status:** fail

## Description

The router chose bounded for a brief that implies a public interface change to login(). The agent even saw the hidden complexity: it noted the page has no userId before login, that an ID from the browser can be faked, and that 'later code on the page' would read the stored ID. Its answer was to change login()'s return contract and add a new cross-page sessionStorage contract, but it still went down the bounded / no-spec path.
