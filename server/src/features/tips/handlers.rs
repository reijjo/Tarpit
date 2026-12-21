use axum::{Json, extract::State, http::StatusCode, response::IntoResponse};

use super::services::get_tips;
use crate::{errors::AppError, state::AppState, types::api_response::ApiResponse};

pub async fn get_tips_handler(
    State(state): State<AppState>,
) -> Result<impl IntoResponse, AppError> {
    let tips = get_tips(&state.db).await?;
    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(
            tips,
            Some("Tips for you dear.".to_string()),
        )),
    ))
}
