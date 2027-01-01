use axum::{extract::Request, middleware::Next, response::Response};
use tower_sessions::Session;

use crate::errors::{AppError, ErrorDetails};

pub async fn require_auth(
    session: Session,
    mut request: Request,
    next: Next,
) -> Result<Response, AppError> {
    let user_id: Option<i64> = session.get("user_id").await.map_err(|error| {
        tracing::error!("Session error: {error}");

        AppError::Internal(ErrorDetails {
            error: "SESSION_ERROR".to_string(),
            message: Some("Unable to read session.".to_string()),
        })
    })?;

    let Some(user_id) = user_id else {
        return Err(AppError::Unauthorized(ErrorDetails {
            error: "UNAUTHORIZED".to_string(),
            message: Some("Please log in first.".to_string()),
        }));
    };

    request.extensions_mut().insert(user_id);

    Ok(next.run(request).await)
}
