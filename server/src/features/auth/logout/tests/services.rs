use axum::{
    Router,
    body::{Body, to_bytes},
    http::{Request, StatusCode, header},
    middleware,
    routing::{get, post},
};
use time::Duration as SessionDuration;
use tower::ServiceExt;
use tower_sessions::{Expiry, Session, SessionManagerLayer};
use tower_sessions_sqlx_store::PostgresStore;

use crate::{
    config::Config, db::connect_session_db, features::auth::logout::handlers::logout_handler,
    middleware::require_auth::require_auth,
};

async fn create_test_session(session: Session) -> String {
    session
        .insert("user_id", 42_i64)
        .await
        .expect("Failed to insert user_id into session");
    session.save().await.expect("Failed to save test session");
    session
        .id()
        .expect("Saved session should have an id")
        .to_string()
}

fn build_test_app(session_store: PostgresStore) -> Router {
    let session_layer = SessionManagerLayer::new(session_store)
        .with_http_only(true)
        .with_expiry(Expiry::OnInactivity(SessionDuration::days(7)));

    let protected = Router::new()
        .route("/protected", get(|| async { StatusCode::OK }))
        .route_layer(middleware::from_fn(require_auth));

    Router::new()
        .route("/test-login", post(create_test_session))
        .route("/logout", post(logout_handler))
        .merge(protected)
        .layer(session_layer)
}

async fn login_and_get_cookie(app: &Router) -> (String, String) {
    let response = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/test-login")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .expect("Test login should succeed");

    assert_eq!(response.status(), StatusCode::OK);
    let cookie = response
        .headers()
        .get(header::SET_COOKIE)
        .expect("Set-Cookie header should be present")
        .to_str()
        .unwrap()
        .split(';')
        .next()
        .unwrap()
        .to_string();
    let body = to_bytes(response.into_body(), usize::MAX).await.unwrap();
    let session_id = String::from_utf8(body.to_vec()).unwrap();

    (session_id, cookie)
}

#[tokio::test]
async fn logout_flushes_session_and_invalidates_cookie() {
    let config = Config::from_env();
    let session_pool = connect_session_db(&config.database_url)
        .await
        .expect("Failed to connect to test session database");
    let session_store = PostgresStore::new(session_pool.clone());
    session_store
        .migrate()
        .await
        .expect("Failed to migrate session store");

    let app = build_test_app(session_store);
    let (session_id, cookie) = login_and_get_cookie(&app).await;

    let before_logout = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/protected")
                .header(header::COOKIE, &cookie)
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(before_logout.status(), StatusCode::OK);

    let logout_res = app
        .clone()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/logout")
                .header(header::COOKIE, &cookie)
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(logout_res.status(), StatusCode::OK);

    let after_logout = app
        .oneshot(
            Request::builder()
                .uri("/protected")
                .header(header::COOKIE, &cookie)
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(after_logout.status(), StatusCode::UNAUTHORIZED);

    let remaining: Option<String> = tower_sessions_sqlx_store::sqlx::query_scalar(
        "SELECT id FROM tower_sessions.session WHERE id = $1",
    )
    .bind(&session_id)
    .fetch_optional(&session_pool)
    .await
    .unwrap();
    assert!(remaining.is_none());
}

#[tokio::test]
async fn expired_session_is_rejected_with_unauthorized() {
    let config = Config::from_env();
    let session_pool = connect_session_db(&config.database_url)
        .await
        .expect("Failed to connect to test session database");
    let session_store = PostgresStore::new(session_pool.clone());
    session_store
        .migrate()
        .await
        .expect("Failed to migrate session store");

    let app = build_test_app(session_store);
    let (session_id, cookie) = login_and_get_cookie(&app).await;

    tower_sessions_sqlx_store::sqlx::query(
        "UPDATE tower_sessions.session
         SET expiry_date = NOW() - INTERVAL '1 minute'
         WHERE id = $1",
    )
    .bind(&session_id)
    .execute(&session_pool)
    .await
    .expect("Failed to expire test session");

    let response = app
        .oneshot(
            Request::builder()
                .uri("/protected")
                .header(header::COOKIE, &cookie)
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);

    tower_sessions_sqlx_store::sqlx::query("DELETE FROM tower_sessions.session WHERE id = $1")
        .bind(&session_id)
        .execute(&session_pool)
        .await
        .expect("Failed to clean up expired test session");
}
