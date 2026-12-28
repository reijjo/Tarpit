use crate::features::bets::enums::{BetStatus, FinalType};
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
    pub won: i64,
    pub lost: i64,
    pub push: i64,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct RecentBet {
    pub id: i64,
    pub stake: Decimal,
    pub final_odds: Decimal,
    pub final_type: FinalType,
    pub is_all_draw_bet: bool,
    pub status: BetStatus,
    pub freebet: bool,
    pub event_date: NaiveDate,
}
