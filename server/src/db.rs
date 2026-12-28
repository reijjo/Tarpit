use std::time::Duration;

use sqlx::{Executor, PgPool, postgres::PgPoolOptions};
use tower_sessions_sqlx_store::sqlx::{
    Executor as SessionExecutor, PgPool as SessionPgPool,
    postgres::PgPoolOptions as SessionPgPoolOptions,
};

const ACQUIRE_TIMEOUT: Duration = Duration::from_secs(3);
const IDLE_TIMEOUT: Duration = Duration::from_secs(300);

pub async fn connect_db(database_url: &str) -> Result<PgPool, sqlx::Error> {
    PgPoolOptions::new()
        .max_connections(10)
        .acquire_timeout(ACQUIRE_TIMEOUT)
        .idle_timeout(IDLE_TIMEOUT)
        .after_connect(|conn, _meta| {
            Box::pin(async move {
                conn.execute("SET statement_timeout = '5000'").await?;
                Ok(())
            })
        })
        .connect(database_url)
        .await
}

pub async fn connect_session_db(
    database_url: &str,
) -> Result<SessionPgPool, tower_sessions_sqlx_store::sqlx::Error> {
    SessionPgPoolOptions::new()
        .max_connections(5)
        .acquire_timeout(ACQUIRE_TIMEOUT)
        .idle_timeout(IDLE_TIMEOUT)
        .after_connect(|conn, _meta| {
            Box::pin(async move {
                conn.execute("SET statement_timeout = '5000'").await?;
                Ok(())
            })
        })
        .connect(database_url)
        .await
}

// TESTS
#[cfg(test)]
mod tests {
    use super::*;
    use crate::config::Config;

    #[tokio::test]
    async fn test_database_connection() {
        let config = Config::from_env();

        let pool = connect_db(&config.database_url)
            .await
            .expect("Failed to connect to test database");

        let timeout: String = sqlx::query_scalar("SHOW statement_timeout")
            .fetch_one(&pool)
            .await
            .expect("Test database query failed");

        assert_eq!(timeout, "5s");
    }
}
