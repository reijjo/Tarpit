# Backend instructions

## Commands

- Start the backend: `cargo fmt && cargo clippy -- -D warnings && cargo run`
- Run tests: `cargo test`

## Architecture

- `src/features/` — feature modules; handlers, services, repositories, and types live with their feature
- `src/middleware/` — authentication and request logging
- `src/types/` and `src/utils/` — shared types and helpers
- `src/main.rs`, `app.rs`, `config.rs`, `db.rs`, and `state.rs` — startup, routing, configuration, database, and application state
- `src/errors.rs` — shared errors; `migrations/` — database migrations
