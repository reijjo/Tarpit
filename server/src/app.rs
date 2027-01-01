use std::time::Duration;

use crate::{
    errors::{AppError, ErrorDetails, unkown_endpoint},
    features::{auth, bets, dashboard, health, ready, tips},
    middleware::request_logger::request_logger,
    state::AppState,
};
use axum::{
    BoxError, Router,
    error_handling::HandleErrorLayer,
    http::{HeaderValue, StatusCode, header},
    middleware::map_response,
    response::Response,
};
use sqlx::PgPool;
use tower::{ServiceBuilder, limit::GlobalConcurrencyLimitLayer};
use tower_http::timeout::TimeoutLayer;
use tower_sessions::SessionManagerLayer;
use tower_sessions_sqlx_store::PostgresStore;

async fn no_store_headers(mut response: Response) -> Response {
    response
        .headers_mut()
        .insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    response
}

async fn handle_overload(_err: BoxError) -> AppError {
    AppError::ServiceUnavailable(ErrorDetails {
        error: "SERVER_OVERLOADED".to_string(),
        message: Some("Server is busy. Please try again shortly.".to_string()),
    })
}

pub fn create_app(pool: PgPool, session_layer: SessionManagerLayer<PostgresStore>) -> Router {
    create_app_with_concurrency_limit(pool, session_layer, 30)
}

pub fn create_app_with_concurrency_limit(
    pool: PgPool,
    session_layer: SessionManagerLayer<PostgresStore>,
    max_concurrent_requests: usize,
) -> Router {
    let state = AppState::new(pool);

    let api = Router::new()
        .nest("/auth", auth::router())
        .nest("/bets", bets::router())
        .nest("/dashboard", dashboard::router())
        .layer(map_response(no_store_headers));

    let app = Router::new()
        .merge(tips::router())
        .nest("/api/v1", api)
        .fallback(unkown_endpoint)
        .layer(session_layer)
        .layer(
            ServiceBuilder::new()
                .layer(HandleErrorLayer::new(handle_overload))
                .load_shed()
                .layer(GlobalConcurrencyLimitLayer::new(max_concurrent_requests)),
        )
        .merge(health::router())
        .merge(ready::router())
        .with_state(state)
        .layer(TimeoutLayer::with_status_code(
            StatusCode::REQUEST_TIMEOUT,
            Duration::from_secs(7),
        ));

    request_logger(app)
}

// -----------
// TESTS
// -----------
#[cfg(test)]
#[path = "tests/app.rs"]
mod tests;
