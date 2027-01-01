use crate::types::api_response::ApiResponse;
use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
pub struct ErrorDetails {
    pub error: String,
    pub message: Option<String>,
}

#[allow(dead_code)]
pub enum AppError {
    BadRequest(ErrorDetails),         // 400
    Unauthorized(ErrorDetails),       // 401
    Forbidden(ErrorDetails),          // 403
    NotFound(ErrorDetails),           // 404
    Conflict(ErrorDetails),           // 409
    TooManyRequests(ErrorDetails),    // 429
    Internal(ErrorDetails),           // 500
    ServiceUnavailable(ErrorDetails), // 503
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, details) = match self {
            Self::Internal(details) => (StatusCode::INTERNAL_SERVER_ERROR, details),
            Self::BadRequest(details) => (StatusCode::BAD_REQUEST, details),
            Self::NotFound(details) => (StatusCode::NOT_FOUND, details),
            Self::ServiceUnavailable(details) => (StatusCode::SERVICE_UNAVAILABLE, details),
            Self::Conflict(details) => (StatusCode::CONFLICT, details),
            Self::Unauthorized(details) => (StatusCode::UNAUTHORIZED, details),
            Self::Forbidden(details) => (StatusCode::FORBIDDEN, details),
            Self::TooManyRequests(details) => (StatusCode::TOO_MANY_REQUESTS, details),
        };

        (
            status,
            Json(ApiResponse::<()>::Error {
                success: false,
                error: details.error,
                message: details.message,
            }),
        )
            .into_response()
    }
}

impl From<sqlx::Error> for AppError {
    fn from(err: sqlx::Error) -> Self {
        tracing::error!("Database error: {err}");

        Self::Internal(ErrorDetails {
            error: "DATABASE_ERROR".to_string(),
            message: Some("Database operation failed.".to_string()),
        })
    }
}

pub async fn unkown_endpoint() -> AppError {
    AppError::NotFound(ErrorDetails {
        error: "NOT_FOUND".to_string(),
        message: Some("Nothing to see.".to_string()),
    })
}
