use axum::{
    Json,
    extract::{State, rejection::JsonRejection},
    http::StatusCode,
};
use tower_sessions::Session;

use crate::{
    errors::AppError,
    features::auth::login::services::authenticate_and_create_session,
    state::AppState,
    types::{api_response::ApiResponse, user::User},
    utils::{json::parse_json, validation::validate_payload},
};

use super::types::LoginRequest;

pub async fn login_handler(
    State(state): State<AppState>,
    session: Session,
    payload: Result<Json<LoginRequest>, JsonRejection>,
) -> Result<(StatusCode, Json<ApiResponse<User>>), AppError> {
    let mut payload = parse_json(payload)?;
    payload.login = payload.login.trim().to_lowercase();

    validate_payload(&payload, "Invalid credentials.")?;

    // Authenticate (verify password once) and create session
    let user =
        authenticate_and_create_session(&state.db, &session, &payload.login, &payload.password)
            .await?;

    Ok((
        StatusCode::OK,
        Json(ApiResponse::success(
            user,
            Some("Logging you in...".to_string()),
        )),
    ))
}
