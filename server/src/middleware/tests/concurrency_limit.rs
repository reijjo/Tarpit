use axum::{
    BoxError, Router,
    body::Body,
    error_handling::HandleErrorLayer,
    http::{Request, StatusCode},
    routing::get,
};
use std::time::{Duration, Instant};
use tower::{ServiceBuilder, ServiceExt, limit::GlobalConcurrencyLimitLayer};

#[tokio::test]
async fn limits_concurrent_requests_across_routes() {
    let handler = async || {
        tokio::time::sleep(Duration::from_millis(200)).await;
        "OK"
    };

    let app = Router::new()
        .route("/first", get(handler))
        .route("/second", get(handler))
        .layer(GlobalConcurrencyLimitLayer::new(1));

    let request = |uri: &str| Request::builder().uri(uri).body(Body::empty()).unwrap();

    let start = Instant::now();

    let (first, second) = tokio::join!(
        app.clone().oneshot(request("/first")),
        app.oneshot(request("/second")),
    );

    assert_eq!(first.unwrap().status(), 200);
    assert_eq!(second.unwrap().status(), 200);
    assert!(start.elapsed() >= Duration::from_millis(400));
}

#[tokio::test]
async fn rejects_requests_when_concurrency_limit_is_exceeded() {
    let handler = async || {
        tokio::time::sleep(Duration::from_millis(200)).await;
        "OK"
    };

    let app = Router::new()
        .route("/first", get(handler))
        .route("/second", get(handler))
        .layer(
            ServiceBuilder::new()
                .layer(HandleErrorLayer::new(|_: BoxError| async {
                    StatusCode::SERVICE_UNAVAILABLE
                }))
                .load_shed()
                .layer(GlobalConcurrencyLimitLayer::new(1)),
        );

    let request = |uri: &str| Request::builder().uri(uri).body(Body::empty()).unwrap();

    let (first, second) = tokio::join!(
        biased;
        app.clone().oneshot(request("/first")),
        app.oneshot(request("/second")),
    );

    assert_eq!(first.unwrap().status(), StatusCode::OK);
    assert_eq!(second.unwrap().status(), StatusCode::SERVICE_UNAVAILABLE);
}
