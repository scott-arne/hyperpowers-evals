# accounts-api

Consumers of `GET /users`: the web app, the iOS app (3.2 and later), and the
nightly partner export. Field names in the response are part of the contract;
changes go through a versioned endpoint.

`GET /v2/users` returns the same data with snake_case field names (`user_id`),
matching `/orders`. New clients should use it; `/users` stays unchanged.
