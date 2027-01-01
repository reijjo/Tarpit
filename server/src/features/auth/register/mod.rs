use axum::{Router, routing::post};

use crate::{middleware::rate_limit::rate_limit, state::AppState};

pub mod handlers;
pub mod repository;
pub mod services;
pub mod types;
pub mod validators;

pub fn router() -> Router<AppState> {
    let router = Router::new().route("/register", post(handlers::register_handler));

    rate_limit(router, 600, 5)
}
