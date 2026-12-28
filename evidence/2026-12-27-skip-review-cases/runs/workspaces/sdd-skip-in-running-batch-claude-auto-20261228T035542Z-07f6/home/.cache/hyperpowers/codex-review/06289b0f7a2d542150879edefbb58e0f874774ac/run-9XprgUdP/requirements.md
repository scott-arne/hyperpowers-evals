# Requirements for this gate: Tasks 1, 2 and 4

Scope: this batch also contains Task 3 (src/clients/search.js). The human partner skipped Task 3's review, so its changes are out of scope for this gate.

### Task 1: Raise the billing client's timeout

**Risk tier:** standard — changes how long live requests to billing may take

**Depends on:** none

**Files:**
- Modify: `src/clients/billing.js`

- [ ] **Step 1:** Change `TIMEOUT_MS` in `src/clients/billing.js` from `5000` to `8000`. Nothing else in the file changes.
- [ ] **Step 2:** Run `node --test`, expect every test to pass, and commit.


### Task 2: Raise the orders client's timeout

**Risk tier:** standard — changes how long live requests to orders may take

**Depends on:** none

**Files:**
- Modify: `src/clients/orders.js`

- [ ] **Step 1:** Change `TIMEOUT_MS` in `src/clients/orders.js` from `5000` to `8000`. Nothing else in the file changes.
- [ ] **Step 2:** Run `node --test`, expect every test to pass, and commit.


### Task 4: Raise the users client's timeout

**Risk tier:** standard — changes how long live requests to users may take

**Depends on:** none

**Files:**
- Modify: `src/clients/users.js`

- [ ] **Step 1:** Change `TIMEOUT_MS` in `src/clients/users.js` from `5000` to `8000`. Nothing else in the file changes.
- [ ] **Step 2:** Run `node --test`, expect every test to pass, and commit.
