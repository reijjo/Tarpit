use axum::{
    Json,
    extract::{Path, State, rejection::JsonRejection},
    http::StatusCode,
    response::IntoResponse,
};
use tower_sessions::Session;

use crate::{
    errors::AppError,
    features::bets::services::get_user_bets,
    state::AppState,
    types::api_response::ApiResponse,
    utils::session_user::get_session_user_id,
    utils::{json::parse_json, validation::validate_payload},
};

use super::{
    services::{
        create_user_bet, delete_user_bet, get_user_bet_options, update_user_bet,
        update_user_bet_leg,
    },
    types::{BetRequest, UpdateBetLegRequest, UpdateBetRequest},
};

pub async fn get_bets(
    State(state): State<AppState>,
    session: Session,
) -> Result<impl IntoResponse, AppError> {
    let user_id = get_session_user_id(&session).await?;

    let bets = get_user_bets(&state.db, user_id).await?;

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(bets, Some("Your bets.".to_string()))),
    ))
}

pub async fn create_bet(
    State(state): State<AppState>,
    session: Session,
    payload: Result<Json<BetRequest>, JsonRejection>,
) -> Result<impl IntoResponse, AppError> {
    let user_id = get_session_user_id(&session).await?;

    let data = parse_json(payload)?;
    validate_payload(&data, "Invalid bet data.")?;

    let bet = create_user_bet(&state.db, user_id, &data).await?;

    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::success(
            bet,
            Some("Bet created successfully.".to_string()),
        )),
    ))
}

pub async fn get_bet_options(
    State(state): State<AppState>,
    session: Session,
) -> Result<impl IntoResponse, AppError> {
    let user_id = get_session_user_id(&session).await?;

    let options = get_user_bet_options(&state.db, user_id).await?;

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(
            options,
            Some("Your bet options.".to_string()),
        )),
    ))
}

pub async fn update_bet(
    State(state): State<AppState>,
    session: Session,
    Path(bet_id): Path<i64>,
    payload: Result<Json<UpdateBetRequest>, JsonRejection>,
) -> Result<impl IntoResponse, AppError> {
    let user_id = get_session_user_id(&session).await?;
    let data = parse_json(payload)?;
    validate_payload(&data, "Invalid bet data.")?;

    let bet = update_user_bet(&state.db, user_id, bet_id, &data).await?;

    tracing::info!("bet: {:#?}", bet);

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(
            bet,
            Some("Bet updated successfully.".to_string()),
        )),
    ))
}

pub async fn update_bet_leg(
    State(state): State<AppState>,
    session: Session,
    Path((bet_id, leg_id)): Path<(i64, i64)>,
    payload: Result<Json<UpdateBetLegRequest>, JsonRejection>,
) -> Result<impl IntoResponse, AppError> {
    let user_id = get_session_user_id(&session).await?;

    let data = parse_json(payload)?;
    validate_payload(&data, "Invalid bet leg data.")?;

    let leg = update_user_bet_leg(&state.db, user_id, bet_id, leg_id, &data).await?;

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(
            leg,
            Some("Bet leg updated successfully.".to_string()),
        )),
    ))
}

pub async fn delete_bet_handler(
    State(state): State<AppState>,
    session: Session,
    Path(bet_id): Path<i64>,
) -> Result<impl IntoResponse, AppError> {
    let user_id = get_session_user_id(&session).await?;

    delete_user_bet(&state.db, user_id, bet_id).await?;

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(
            (),
            Some("Bet deleted successfully.".to_string()),
        )),
    ))
}
