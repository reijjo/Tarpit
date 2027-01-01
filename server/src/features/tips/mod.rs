use axum::{Router, routing::get};

use crate::{
    features::tips::handlers::get_tips_handler, middleware::rate_limit::rate_limit, state::AppState,
};

pub mod handlers;
pub mod repository;
pub mod services;
pub mod types;

pub fn router() -> Router<AppState> {
    let router = Router::new().route("/tips", get(get_tips_handler));

    rate_limit(router, 1, 30)
}
