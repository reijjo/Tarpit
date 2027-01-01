use super::*;
use crate::features::bets;
use axum::body::to_bytes;
use axum::{body::Body, extract::ConnectInfo, http::StatusCode, routing::get};
use serde_json::Value;
use sqlx::postgres::{PgConnectOptions, PgPoolOptions};
use std::net::SocketAddr;
use tower::ServiceExt;
use tower_sessions::{MemoryStore, SessionManagerLayer};

#[tokio::test]
async fn blocks_requests_when_ip_limit_is_exceeded() {
    let pool = PgPoolOptions::new().connect_lazy_with(PgConnectOptions::new());

    let router = Router::new().route("/", get(async || "OK"));

    let app = rate_limit(router, 60, 2).with_state::<()>(AppState::new(pool));

    let ip = SocketAddr::from(([127, 0, 0, 1], 3000));

    let request = || {
        Request::builder()
            .uri("/")
            .extension(ConnectInfo(ip))
            .body(Body::empty())
            .unwrap()
    };

    let response = app.clone().oneshot(request()).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);

    let response = app.clone().oneshot(request()).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);

    let response = app.oneshot(request()).await.unwrap();
    assert_eq!(response.status(), StatusCode::TOO_MANY_REQUESTS);
    assert!(response.headers().contains_key("retry-after"));

    let body = to_bytes(response.into_body(), 1024).await.unwrap();
    let json: Value = serde_json::from_slice(&body).unwrap();

    assert_eq!(json["success"], false);
    assert_eq!(json["error"], "TOO_MANY_REQUESTS");
    assert!(json["message"].is_string());
}

#[tokio::test]
async fn different_ips_have_independent_limits() {
    let pool = PgPoolOptions::new().connect_lazy_with(PgConnectOptions::new());

    let router = Router::new().route("/", get(async || "OK"));

    let app = rate_limit(router, 60, 1).with_state::<()>(AppState::new(pool));

    let ip1 = SocketAddr::from(([127, 0, 0, 1], 3000));
    let ip2 = SocketAddr::from(([127, 0, 0, 2], 3000));

    let request = |ip: SocketAddr| {
        Request::builder()
            .uri("/")
            .extension(ConnectInfo(ip))
            .body(Body::empty())
            .unwrap()
    };

    let response = app.clone().oneshot(request(ip1)).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);

    let response = app.clone().oneshot(request(ip1)).await.unwrap();
    assert_eq!(response.status(), StatusCode::TOO_MANY_REQUESTS);

    let response = app.oneshot(request(ip2)).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn different_users_have_independent_limits() {
    let pool = PgPoolOptions::new().connect_lazy_with(PgConnectOptions::new());

    let router = Router::new().route("/", get(async || "OK"));

    let app = user_rate_limit(router, 60000, 1).with_state::<()>(AppState::new(pool));

    let request = |user_id: i64| {
        Request::builder()
            .uri("/")
            .extension(user_id)
            .body(Body::empty())
            .unwrap()
    };

    let response = app.clone().oneshot(request(1)).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);

    let response = app.clone().oneshot(request(1)).await.unwrap();
    assert_eq!(response.status(), StatusCode::TOO_MANY_REQUESTS);

    let response = app.oneshot(request(2)).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn allows_requests_after_replenishment() {
    let pool = PgPoolOptions::new().connect_lazy_with(PgConnectOptions::new());

    let router = Router::new().route("/", get(async || "OK"));

    let app = user_rate_limit(router, 500, 1).with_state::<()>(AppState::new(pool));

    let request = || {
        Request::builder()
            .uri("/")
            .extension(1_i64)
            .body(Body::empty())
            .unwrap()
    };

    let response = app.clone().oneshot(request()).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);

    let response = app.clone().oneshot(request()).await.unwrap();
    assert_eq!(response.status(), StatusCode::TOO_MANY_REQUESTS);

    tokio::time::sleep(Duration::from_millis(600)).await;

    let response = app.oneshot(request()).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);
}

#[tokio::test]
async fn unauthenticated_requests_return_unauthorized() {
    let pool = PgPoolOptions::new().connect_lazy_with(PgConnectOptions::new());

    let session_layer = SessionManagerLayer::new(MemoryStore::default());

    let app = bets::router()
        .layer(session_layer)
        .with_state::<()>(AppState::new(pool));

    let request = Request::builder().uri("/").body(Body::empty()).unwrap();

    let response = app.oneshot(request).await.unwrap();

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}
