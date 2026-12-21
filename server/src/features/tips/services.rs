use sqlx::PgPool;

use crate::errors::{AppError, ErrorDetails};

use super::{repository::find_tips_sql, types::Tip};

pub async fn get_tips(db: &PgPool) -> Result<Vec<Tip>, AppError> {
    let tips = find_tips_sql(db).await.map_err(|err| {
        tracing::error!("Failed to fetch tips: {err}");

        AppError::Internal(ErrorDetails {
            error: "DATABASE_ERROR".to_string(),
            message: Some("Failed to fetch tips".to_string()),
        })
    })?;

    Ok(tips)
}
