use axum::extract::{Query, rejection::QueryRejection};

use crate::errors::{AppError, ErrorDetails};

pub fn parse_query<T>(query: Result<Query<T>, QueryRejection>) -> Result<T, AppError> {
    match query {
        Ok(Query(value)) => Ok(value),
        Err(error) => {
            tracing::warn!("Query problems: {error}");

            Err(AppError::BadRequest(ErrorDetails {
                error: "INVALID_QUERY".to_string(),
                message: Some("Invalid query parameters.".to_string()),
            }))
        }
    }
}
