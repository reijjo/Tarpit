use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use sqlx::types::Decimal;
use validator::Validate;

use crate::features::bets::{
    enums::{BetStatus, BetType, FinalType},
    types::BetSelection,
};

#[derive(Debug, Serialize, Deserialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Tip {
    pub id: i64,
    pub stake: Decimal,
    pub final_odds: Decimal,
    pub final_type: FinalType,
    pub status: BetStatus,
    pub is_pick_of_day: bool,

    #[sqlx(skip)]
    pub legs: Vec<TipLeg>,
}

#[derive(Debug, Serialize, Deserialize, Validate, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct TipLeg {
    pub id: i64,
    pub bet_id: i64,
    pub category_id: i64,
    pub category_name: Option<String>,
    pub home_team: String,
    pub away_team: String,
    pub event_date: NaiveDate,
    pub odds: Decimal,
    pub bet_type: BetType,

    #[validate(nested)]
    #[sqlx(json)]
    pub selections: Vec<BetSelection>,
    pub home_result: Option<i32>,
    pub away_result: Option<i32>,
    pub result: BetStatus,
}
