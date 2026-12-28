use axum::{
    Json,
    extract::{
        Path, Query, State,
        rejection::{JsonRejection, QueryRejection},
    },
    http::StatusCode,
    response::IntoResponse,
};
use tower_sessions::Session;

use crate::features::auth::me::services::get_current_user;
use crate::{
    errors::{AppError, ErrorDetails},
    features::bets::{services::get_user_bets, types::GetBetsQuery},
    state::AppState,
    types::api_response::ApiResponse,
    utils::{
        json::parse_json, query::parse_query, session_user::get_session_user_id,
        validation::validate_payload,
    },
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
    query: Result<Query<GetBetsQuery>, QueryRejection>,
) -> Result<impl IntoResponse, AppError> {
    let user_id = get_session_user_id(&session).await?;
    let query = parse_query(query)?;

    if query.limit.is_some_and(|limit| limit < 1) {
        return Err(AppError::BadRequest(ErrorDetails {
            error: "INVALID_LIMIT".to_string(),
            message: Some("Limit must be greater than zero.".to_string()),
        }));
    }

    let bets = get_user_bets(&state.db, user_id, query.limit).await?;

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

    if data.is_pick_of_day.is_some() {
        let user = get_current_user(&state.db, &session).await?;

        if user.role != "boss" {
            return Err(AppError::Forbidden(ErrorDetails {
                error: "BOSS_ONLY".to_string(),
                message: Some("Only the boss can manage picks of the day.".to_string()),
            }));
        }
    }

    let bet = update_user_bet(&state.db, user_id, bet_id, &data).await?;

    tracing::info!(bet_id = bet.id, "Updated bet");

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
