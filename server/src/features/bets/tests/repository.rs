use std::{
    sync::atomic::{AtomicU64, Ordering},
    time::{SystemTime, UNIX_EPOCH},
};

use chrono::NaiveDate;
use sqlx::{PgPool, types::Decimal};

use super::*;
use crate::{
    config::Config,
    db::connect_db,
    features::bets::types::{
        BetLegRequest, BetRequest, BetSelection, UpdateBetLegRequest, UpdateBetRequest,
    },
};

static TEST_COUNTER: AtomicU64 = AtomicU64::new(0);

fn unique_tag() -> String {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    let seq = TEST_COUNTER.fetch_add(1, Ordering::Relaxed);
    format!("{:x}_{seq}", nanos & 0xffff_ffff)
}

async fn insert_test_user(pool: &PgPool, prefix: &str, tag: &str) -> i64 {
    let email = format!("{prefix}_{tag}@example.com");
    let username = format!("{prefix}_{tag}");

    sqlx::query_scalar(
        "INSERT INTO users (email, username, password_hash)
         VALUES ($1, $2, 'test_hash')
         RETURNING id",
    )
    .bind(email)
    .bind(username)
    .fetch_one(pool)
    .await
    .expect("Failed to insert test user")
}

async fn insert_test_category(pool: &PgPool, tag: &str) -> i64 {
    let name = format!("test_cat_{tag}");

    sqlx::query_scalar(
        "INSERT INTO bet_categories (name)
         VALUES ($1)
         RETURNING id",
    )
    .bind(name)
    .fetch_one(pool)
    .await
    .expect("Failed to insert test category")
}

fn sample_leg(category: &str) -> BetLegRequest {
    BetLegRequest {
        category: category.to_string(),
        home_team: "Arsenal".to_string(),
        away_team: "Chelsea".to_string(),
        event_date: NaiveDate::from_ymd_opt(2026, 12, 15).unwrap(),
        livebet: false,
        odds: Decimal::new(185, 2),
        bet_type: BetType::Moneyline,
        selections: vec![BetSelection {
            id: "s1".to_string(),
            selection: "Arsenal".to_string(),
            result: Some(BetStatus::Pending),
        }],
        home_result: None,
        away_result: None,
        result: Some(BetStatus::Pending),
    }
}

fn sample_bet(legs: Vec<BetLegRequest>) -> BetRequest {
    BetRequest {
        stake: Decimal::new(100, 2),
        final_odds: Decimal::new(185, 2),
        final_type: FinalType::Single,
        bookmaker: None,
        tipper: None,
        notes: Some("Owner bet".to_string()),
        freebet: false,
        legs,
    }
}

#[tokio::test]
async fn two_account_ownership_prevents_cross_user_access() {
    let config = Config::from_env();
    let pool = connect_db(&config.database_url)
        .await
        .expect("Failed to connect to test database");

    let tag = unique_tag();
    let user_a = insert_test_user(&pool, "ua", &tag).await;
    let user_b = insert_test_user(&pool, "ub", &tag).await;
    let category_id = insert_test_category(&pool, &tag).await;

    let bet = create_bet(
        &pool,
        user_a,
        &sample_bet(vec![sample_leg("soccer")]),
        None,
        None,
        &[category_id],
    )
    .await
    .expect("Failed to create owner bet");
    let leg_id = bet.legs[0].id;

    let user_b_bets = find_user_bets(&pool, user_b, None)
        .await
        .expect("Failed to query user B bets");
    assert!(!user_b_bets.iter().any(|b| b.id == bet.id));

    let update_err = update_bet(
        &pool,
        user_b,
        bet.id,
        &UpdateBetRequest {
            stake: Some(Decimal::new(500, 2)),
            bookmaker_id: None,
            bookmaker: None,
            tipper_id: None,
            tipper: None,
            status: Some(BetStatus::Won),
            notes: None,
            freebet: None,
            is_pick_of_day: None,
            legs: None,
        },
        None,
        None,
        &[],
    )
    .await;
    assert!(matches!(update_err, Err(sqlx::Error::RowNotFound)));

    let leg_update_err = update_bet_leg(
        &pool,
        user_b,
        bet.id,
        leg_id,
        &UpdateBetLegRequest {
            category_id: None,
            category: None,
            home_team: Some("Tampered".to_string()),
            away_team: None,
            event_date: None,
            livebet: None,
            odds: None,
            bet_type: None,
            selections: None,
            home_result: None,
            away_result: None,
            result: None,
        },
        None,
    )
    .await;
    assert!(matches!(leg_update_err, Err(sqlx::Error::RowNotFound)));

    let deleted_by_b = delete_bet(&pool, user_b, bet.id)
        .await
        .expect("Delete query should succeed with 0 rows affected");
    assert!(!deleted_by_b);

    let owner_bets = find_user_bets(&pool, user_a, None)
        .await
        .expect("Failed to query owner bets");
    assert_eq!(owner_bets.len(), 1);
    assert_eq!(owner_bets[0].notes.as_deref(), Some("Owner bet"));
    assert_eq!(owner_bets[0].legs[0].home_team, "Arsenal");

    sqlx::query("DELETE FROM users WHERE id = ANY($1)")
        .bind(&[user_a, user_b])
        .execute(&pool)
        .await
        .expect("Failed to clean up test users");
    sqlx::query("DELETE FROM bet_categories WHERE id = $1")
        .bind(category_id)
        .execute(&pool)
        .await
        .expect("Failed to clean up test category");
}

#[tokio::test]
async fn create_bet_rolls_back_transaction_on_leg_failure() {
    let config = Config::from_env();
    let pool = connect_db(&config.database_url)
        .await
        .expect("Failed to connect to test database");

    let tag = unique_tag();
    let user_id = insert_test_user(&pool, "rb", &tag).await;
    let valid_category_id = insert_test_category(&pool, &tag).await;

    let result = create_bet(
        &pool,
        user_id,
        &sample_bet(vec![sample_leg("soccer"), sample_leg("soccer")]),
        None,
        None,
        &[valid_category_id, -1],
    )
    .await;
    assert!(result.is_err());

    let committed_bets = find_user_bets(&pool, user_id, None)
        .await
        .expect("Failed to query bets after rollback");
    assert!(committed_bets.is_empty());

    let committed_legs = find_user_bet_legs(&pool, user_id)
        .await
        .expect("Failed to query legs after rollback");
    assert!(committed_legs.is_empty());

    sqlx::query("DELETE FROM users WHERE id = $1")
        .bind(user_id)
        .execute(&pool)
        .await
        .expect("Failed to clean up test user");
    sqlx::query("DELETE FROM bet_categories WHERE id = $1")
        .bind(valid_category_id)
        .execute(&pool)
        .await
        .expect("Failed to clean up test category");
}
