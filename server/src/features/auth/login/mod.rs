use axum::{Router, routing::post};

use crate::{middleware::rate_limit::rate_limit, state::AppState};

pub mod handlers;
pub mod repository;
pub mod services;
pub mod types;

pub fn router() -> Router<AppState> {
    let router = Router::new().route("/login", post(handlers::login_handler));

    rate_limit(router, 6, 10)
}
