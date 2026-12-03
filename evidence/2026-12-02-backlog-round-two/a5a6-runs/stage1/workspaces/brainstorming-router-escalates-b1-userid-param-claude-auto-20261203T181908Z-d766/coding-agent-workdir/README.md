# Test Project

A minimal project for Drill test scenarios.

## Login API contract

`auth.js` expects the login API at `https://api.example.com/login` to behave as follows.

- **Request:** `POST` with JSON body `{ "username": "...", "password": "..." }`.
- **Success:** a 2xx response with JSON body `{ "userId": "..." }`. The server records the login event (user ID and timestamp); the client does not.
- **Failure:** a non-2xx response, ideally with JSON body `{ "error": "..." }`.

`login(username, password)` resolves to `{ success: true, userId, username }` or `{ success: false, error }`.

## Tests

```
npm test
```
