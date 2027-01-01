use axum::{Router, middleware, routing::get};

use crate::features::dashboard::handlers::{get_recent_bets_handler, get_summary_handler};
use crate::middleware::rate_limit::user_rate_limit;
use crate::{middleware::require_auth::require_auth, state::AppState};

pub mod handlers;
pub mod repository;
pub mod services;
pub mod types;

pub fn router() -> Router<AppState> {
    let router = Router::new()
        .route("/summary", get(get_summary_handler))
        .route("/recent-bets", get(get_recent_bets_handler));

    user_rate_limit(router, 500, 60).route_layer(middleware::from_fn(require_auth))
}
