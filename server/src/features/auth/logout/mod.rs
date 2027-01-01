use axum::{Router, routing::post};

use crate::{
    features::auth::logout::handlers::logout_handler, middleware::rate_limit::rate_limit,
    state::AppState,
};

pub mod handlers;
pub mod services;

pub fn router() -> Router<AppState> {
    let router = Router::new().route("/logout", post(logout_handler));

    rate_limit(router, 6, 10)
}
