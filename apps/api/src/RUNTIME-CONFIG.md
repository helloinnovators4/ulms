# API runtime configuration

The API reads `PORT` and `HOST` at process startup.

- `PORT` is an integer from 1 through 65535; it defaults to `3000`. Invalid values fail startup rather than silently selecting another port.
- `HOST` defaults to `0.0.0.0`. Set it to `127.0.0.1` for local-only development.
- Copy `.env.example` to a local `.env` when running outside a managed environment. Never commit real credentials or secrets.

This is process configuration only. It does not establish authentication, tenant data isolation, readiness checks, or production deployment safety.
