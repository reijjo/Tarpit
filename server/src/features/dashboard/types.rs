use serde::{Deserialize, Serialize};
use sqlx::{FromRow, types::Decimal};

// -------------
// Summary
// -------------
#[derive(Debug, Serialize, Deserialize, FromRow)]
#[serde(rename_all = "camelCase")]
pub struct DashboardSummary {
    pub total_bets: i64,
    pub total_stake: Decimal,
    pub total_profit: Decimal,
}
