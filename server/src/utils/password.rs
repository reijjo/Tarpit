use std::{sync::LazyLock, time::Duration};

use tokio::sync::Semaphore;

use crate::errors::{AppError, ErrorDetails};

const ARGON2_ACQUIRE_TIMEOUT: Duration = Duration::from_secs(3);

static ARGON2_SEMAPHORE: LazyLock<Semaphore> = LazyLock::new(|| {
    let permits = std::thread::available_parallelism()
        .map(|n| n.get().clamp(2, 8))
        .unwrap_or(4);
    Semaphore::new(permits)
});

/// Runs CPU-intensive Argon2 work on a blocking thread with bounded concurrency.
pub async fn run_argon2<F, R>(
    f: F,
    error_code: &'static str,
    error_message: &'static str,
) -> Result<R, AppError>
where
    F: FnOnce() -> R + Send + 'static,
    R: Send + 'static,
{
    let _permit = tokio::time::timeout(ARGON2_ACQUIRE_TIMEOUT, ARGON2_SEMAPHORE.acquire())
        .await
        .map_err(|_| {
            tracing::warn!("Argon2 concurrency limit reached; timed out waiting for permit");
            AppError::ServiceUnavailable(ErrorDetails {
                error: "AUTH_BUSY".to_string(),
                message: Some("Server is busy, please try again shortly.".to_string()),
            })
        })?
        .map_err(|error| {
            tracing::error!("Argon2 semaphore closed: {error}");
            AppError::Internal(ErrorDetails {
                error: error_code.to_string(),
                message: Some(error_message.to_string()),
            })
        })?;

    tokio::task::spawn_blocking(f).await.map_err(|error| {
        tracing::error!("Argon2 blocking task failed: {error}");
        AppError::Internal(ErrorDetails {
            error: error_code.to_string(),
            message: Some(error_message.to_string()),
        })
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn run_argon2_executes_off_async_worker() {
        let caller_thread = std::thread::current().id();
        let Ok(worker_thread) =
            run_argon2(|| std::thread::current().id(), "TEST_ERROR", "Test failed.").await
        else {
            panic!("run_argon2 should succeed");
        };

        assert_ne!(caller_thread, worker_thread);
    }
}
