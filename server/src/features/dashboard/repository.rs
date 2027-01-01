use sqlx::PgPool;

use super::types::{DashboardSummary, RecentBet};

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
					) AS total_profit,

					 COUNT(*) FILTER (
							WHERE status IN ('won', 'half_won')
					) AS won,

					COUNT(*) FILTER (
							WHERE status IN ('lost', 'half_lost')
					) AS lost,

					COUNT(*) FILTER (
							WHERE status = 'push'
					) AS push

			FROM bets
			WHERE user_id = $1;",
    )
    .bind(user_id)
    .fetch_one(db)
    .await?;

    Ok(summary)
}

pub async fn get_recent_sql(db: &PgPool, user_id: i64) -> Result<Vec<RecentBet>, sqlx::Error> {
    let recent: Vec<RecentBet> = sqlx::query_as::<_, RecentBet>(
        "SELECT
									b.id,
									b.stake,
									b.final_odds,
									b.final_type,
									(COUNT(*) >= 3 AND BOOL_AND(
										bl.bet_type = 'three_way'
										AND COALESCE(bl.selections->0->>'selection' LIKE '% Draw', FALSE)
									)) AS is_all_draw_bet,
									b.status,
									b.freebet,
									MAX(bl.event_date) AS event_date
							FROM bets b
							JOIN bet_legs bl ON bl.bet_id = b.id
							WHERE b.user_id = $1
							GROUP BY b.id
							HAVING MAX(bl.event_date)
									BETWEEN CURRENT_DATE - 89 AND CURRENT_DATE
							ORDER BY event_date DESC;",
    )
    .bind(user_id)
    .fetch_all(db)
    .await?;

    Ok(recent)
}

// -----------
// TESTS
// -----------
#[cfg(test)]
#[path = "tests/repository.rs"]
mod tests;
