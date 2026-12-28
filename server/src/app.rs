use std::time::Duration;

use crate::{
    errors::unkown_endpoint,
    features::{auth, bets, dashboard, health, ready, tips},
    middleware::request_logger::request_logger,
    state::AppState,
};
use axum::{
    Router,
    http::{HeaderValue, StatusCode, header},
    middleware::map_response,
    response::Response,
};
use sqlx::PgPool;
use tower_http::timeout::TimeoutLayer;
use tower_sessions::SessionManagerLayer;
use tower_sessions_sqlx_store::PostgresStore;

async fn no_store_headers(mut response: Response) -> Response {
    response
        .headers_mut()
        .insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
    response
}

pub fn create_app(pool: PgPool, session_layer: SessionManagerLayer<PostgresStore>) -> Router {
    let state = AppState::new(pool);

    let api = Router::new()
        .nest("/auth", auth::router())
        .nest("/bets", bets::router())
        .nest("/dashboard", dashboard::router())
        .layer(map_response(no_store_headers));

    let app = Router::new()
        .merge(health::router())
        .merge(ready::router())
        .merge(tips::router())
        .nest("/api/v1", api)
        .fallback(unkown_endpoint)
        .with_state(state)
        .layer(session_layer)
        .layer(TimeoutLayer::with_status_code(
            StatusCode::REQUEST_TIMEOUT,
            Duration::from_secs(7),
        ));

    request_logger(app)
}
