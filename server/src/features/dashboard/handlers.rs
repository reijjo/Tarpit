use axum::{Json, extract::State, http::StatusCode, response::IntoResponse};
use tower_sessions::Session;

use crate::{
    errors::AppError, state::AppState, types::api_response::ApiResponse,
    utils::session_user::get_session_user_id,
};

use super::services::{get_dashboard_summary, get_recent_bets};

pub async fn get_summary_handler(
    State(state): State<AppState>,
    session: Session,
) -> Result<impl IntoResponse, AppError> {
    let user_id = get_session_user_id(&session).await?;

    let summary = get_dashboard_summary(&state.db, user_id).await?;

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(
            summary,
            Some("Dashboard summary ok.".to_string()),
        )),
    ))
}

pub async fn get_recent_bets_handler(
    State(state): State<AppState>,
    session: Session,
) -> Result<impl IntoResponse, AppError> {
    let user_id = get_session_user_id(&session).await?;

    let recent = get_recent_bets(&state.db, user_id).await?;

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(
            recent,
            Some("Recent bets.".to_string()),
        )),
    ))
}
