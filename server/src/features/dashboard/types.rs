use crate::features::bets::enums::BetStatus;
use chrono::NaiveDate;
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

#[derive(Debug, Serialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct RecentBet {
    pub id: i64,
    pub stake: Decimal,
    pub final_odds: Decimal,
    pub status: BetStatus,
    pub freebet: bool,
    pub event_date: NaiveDate,
}
