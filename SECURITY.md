# Security

## Report a vulnerability

Report a vulnerability through [GitHub's private vulnerability reporting](https://github.com/thirathawat/database-camp/security/advisories/new). Do not open an issue for one that is not fixed yet.

Include the commit you tested, the impact and the steps to reproduce it. Leave out real passwords, session cookies, reset links and other learners' data.

Fixes go to the `main` branch. There are no releases to update separately.

## How accounts are protected

[Architecture](docs/architecture.md#security) describes how passwords, sessions, password resets, roles and solutions are handled, and which risks are accepted. [Operations](docs/operations.md#put-it-behind-https) covers HTTPS and the request limit that the server leaves to the proxy.
