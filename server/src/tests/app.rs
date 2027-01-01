use axum::{
    body::{Body, to_bytes},
    http::{Request, StatusCode},
};
use serde_json::Value;
use tower::ServiceExt;
use tower_sessions::SessionManagerLayer;
use tower_sessions_sqlx_store::PostgresStore;

use super::create_app_with_concurrency_limit;
use crate::{
    config::Config,
    db::{connect_db, connect_session_db},
};

#[tokio::test]
async fn assembled_app_returns_overload_json_and_keeps_health_and_ready_accessible() {
    let config = Config::from_env();
    let pool = connect_db(&config.database_url)
        .await
        .expect("Failed to connect to test database");
    let session_pool = connect_session_db(&config.database_url)
        .await
        .expect("Failed to connect to test session database");

    let session_store = PostgresStore::new(session_pool);
    let session_layer = SessionManagerLayer::new(session_store);
    let app = create_app_with_concurrency_limit(pool, session_layer, 0);

    let overload_res = app
        .clone()
        .oneshot(Request::builder().uri("/tips").body(Body::empty()).unwrap())
        .await
        .expect("Overload request should return a response");

    assert_eq!(overload_res.status(), StatusCode::SERVICE_UNAVAILABLE);
    let body = to_bytes(overload_res.into_body(), usize::MAX)
        .await
        .expect("Failed to read overload response body");
    let json: Value = serde_json::from_slice(&body).expect("Overload body should be valid JSON");
    assert_eq!(json["success"], false);
    assert_eq!(json["error"], "SERVER_OVERLOADED");
    assert_eq!(json["message"], "Server is busy. Please try again shortly.");

    let health_res = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/health")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .expect("Health request should succeed under overload");
    assert_eq!(health_res.status(), StatusCode::OK);

    let ready_res = app
        .oneshot(
            Request::builder()
                .uri("/ready")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .expect("Ready request should succeed under overload");
    assert_eq!(ready_res.status(), StatusCode::OK);
}
