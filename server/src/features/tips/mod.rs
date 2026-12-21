use axum::{Router, routing::get};

use crate::{features::tips::handlers::get_tips_handler, state::AppState};

pub mod handlers;
pub mod repository;
pub mod services;
pub mod types;

pub fn router() -> Router<AppState> {
    Router::new().route("/tips", get(get_tips_handler))
}
