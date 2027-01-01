use axum::{Router, routing::get};

use crate::{
    features::auth::me::handlers::me_handler, middleware::rate_limit::rate_limit, state::AppState,
};

pub mod handlers;
pub mod services;

pub fn router() -> Router<AppState> {
    let router = Router::new().route("/me", get(me_handler));

    rate_limit(router, 1, 60)
}
