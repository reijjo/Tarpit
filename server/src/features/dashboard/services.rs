use sqlx::PgPool;

use super::{repository::get_summary_sql, types::DashboardSummary};
use crate::errors::{AppError, ErrorDetails};

pub async fn get_dashboard_summary(
    db: &PgPool,
    user_id: i64,
) -> Result<DashboardSummary, AppError> {
    let summary = get_summary_sql(db, user_id).await.map_err(|err| {
        tracing::error!("Failed to fetch summary: {err}");

        AppError::Internal(ErrorDetails {
            error: "DATABASE_ERROR".to_string(),
            message: Some("Failed to fetch summary".to_string()),
        })
    })?;

    Ok(summary)
}
