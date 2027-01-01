use crate::{
    features::bets::handlers::{
        create_bet, delete_bet_handler, get_bet_options, get_bets, update_bet, update_bet_leg,
    },
    middleware::{rate_limit::user_rate_limit, require_auth::require_auth},
    state::AppState,
};
use axum::{
    Router, middleware,
    routing::{get, patch},
};

pub mod bookmakers;
pub mod categories;
pub mod enums;
pub mod handlers;
pub mod repository;
pub mod services;
pub mod tippers;
pub mod types;
pub mod validators;

pub fn router() -> Router<AppState> {
    let router = Router::new()
        .route("/", get(get_bets).post(create_bet))
        .route("/options", get(get_bet_options))
        .route("/{id}", patch(update_bet).delete(delete_bet_handler))
        .route("/{id}/legs/{leg_id}", patch(update_bet_leg))
        .merge(categories::router())
        .merge(bookmakers::router())
        .merge(tippers::router());

    user_rate_limit(router, 500, 60).route_layer(middleware::from_fn(require_auth))
}
