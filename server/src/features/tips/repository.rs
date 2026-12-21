use sqlx::PgPool;

use super::types::{Tip, TipLeg};
pub async fn find_tips_sql(db: &PgPool) -> Result<Vec<Tip>, sqlx::Error> {
    let mut tips = sqlx::query_as::<_, Tip>(
        "SELECT id, user_id, stake, final_odds, final_type, status, is_pick_of_day
         FROM bets
         WHERE is_pick_of_day = $1
         ORDER BY created_at DESC, id DESC",
    )
    .bind(true)
    .fetch_all(db)
    .await?;

    let tips_ids: Vec<i64> = tips.iter().map(|bet| bet.id).collect();

    let legs = sqlx::query_as::<_, TipLeg>(
        "SELECT *
     FROM bet_legs
     WHERE bet_id = ANY($1)
     ORDER BY id",
    )
    .bind(&tips_ids)
    .fetch_all(db)
    .await?;

    for leg in legs {
        if let Some(tip) = tips.iter_mut().find(|tip| tip.id == leg.bet_id) {
            tip.legs.push(leg);
        }
    }

    Ok(tips)
}
