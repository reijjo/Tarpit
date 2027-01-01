use axum::{
    Router,
    http::Request,
    response::{IntoResponse, Response},
};
use tower_governor::{
    GovernorError::{self, TooManyRequests, UnableToExtractKey},
    GovernorLayer,
    governor::GovernorConfigBuilder,
    key_extractor::KeyExtractor,
};

use crate::{
    errors::{AppError, ErrorDetails},
    state::AppState,
};

use std::{sync::Arc, time::Duration};

fn is_rate_limit_disabled() -> bool {
    std::env::var("APP_ENV").as_deref() == Ok("test")
        && std::env::var("DISABLE_RATE_LIMIT").as_deref() == Ok("true")
}

pub fn rate_limit(router: Router<AppState>, seconds: u64, burst: u32) -> Router<AppState> {
    if is_rate_limit_disabled() {
        return router;
    }

    let config = GovernorConfigBuilder::default()
        .per_second(seconds)
        .burst_size(burst)
        .finish()
        .expect("Failed to create rate limiter");

    spawn_cleanup(config.limiter(), |limiter| limiter.retain_recent());

    router.layer(GovernorLayer::new(config).error_handler(rate_limit_error))
}

pub fn user_rate_limit(
    router: Router<AppState>,
    milliseconds: u64,
    burst: u32,
) -> Router<AppState> {
    if is_rate_limit_disabled() {
        return router;
    }

    let config = GovernorConfigBuilder::default()
        .key_extractor(UserIdExtractor)
        .per_millisecond(milliseconds)
        .burst_size(burst)
        .finish()
        .expect("Failed to create user rate limiter");

    spawn_cleanup(config.limiter(), |limiter| limiter.retain_recent());

    router.layer(GovernorLayer::new(config).error_handler(rate_limit_error))
}

// Rate limit error & KeyExtractor for user spefic rate limiter
fn rate_limit_error(err: GovernorError) -> Response {
    match err {
        TooManyRequests { wait_time, headers } => {
            let mut response = AppError::TooManyRequests(ErrorDetails {
                error: "TOO_MANY_REQUESTS".to_string(),
                message: Some(format!(
                    "Too many requests. Please try again in {wait_time} seconds."
                )),
            })
            .into_response();

            if let Some(headers) = headers {
                response.headers_mut().extend(headers);
            }

            response
        }
        _ => AppError::Internal(ErrorDetails {
            error: "RATE_LIMIT_ERROR".to_string(),
            message: Some("Something went wrong.".to_string()),
        })
        .into_response(),
    }
}

fn spawn_cleanup<T>(limiter: &Arc<T>, cleanup: fn(&T))
where
    T: Send + Sync + 'static,
{
    let limiter = Arc::downgrade(limiter);

    tokio::spawn(async move {
        loop {
            tokio::time::sleep(Duration::from_secs(60)).await;

            let Some(limiter) = limiter.upgrade() else {
                break;
            };

            cleanup(&limiter);
        }
    });
}

#[derive(Clone)]
struct UserIdExtractor;

impl KeyExtractor for UserIdExtractor {
    type Key = i64;

    fn extract<T>(&self, request: &Request<T>) -> Result<Self::Key, GovernorError> {
        request
            .extensions()
            .get::<i64>()
            .copied()
            .ok_or(UnableToExtractKey)
    }
}

// -----------
// TESTS
// -----------
#[cfg(test)]
#[path = "tests/rate_limit.rs"]
mod tests;
