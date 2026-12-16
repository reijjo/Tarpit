use sqlx::PgPool;

use super::types::DashboardSummary;

pub async fn get_summary_sql(db: &PgPool, user_id: i64) -> Result<DashboardSummary, sqlx::Error> {
    let summary: DashboardSummary = sqlx::query_as::<_, DashboardSummary>(
        "SELECT
					COUNT(*) AS total_bets,

					COALESCE(
							SUM(stake) FILTER (WHERE status != 'pending'),
							0
					) AS total_stake,

					COALESCE(
							SUM(
									CASE status
											WHEN 'won' THEN stake * (final_odds - 1)
											WHEN 'lost' THEN -stake
											WHEN 'half_won' THEN stake * (final_odds - 1) / 2
											WHEN 'half_lost' THEN -stake / 2
											ELSE 0
									END
							),
							0
					) AS total_profit
			FROM bets
			WHERE user_id = $1;",
    )
    .bind(user_id)
    .fetch_one(db)
    .await?;

    Ok(summary)
}
