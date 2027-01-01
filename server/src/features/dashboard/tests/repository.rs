use std::{
    sync::atomic::{AtomicU64, Ordering},
    time::{SystemTime, UNIX_EPOCH},
};

use chrono::{NaiveDate, Utc};
use sqlx::{PgPool, types::Decimal};

use super::*;
use crate::{
    config::Config,
    db::connect_db,
    features::bets::{
        enums::{BetStatus, BetType, FinalType},
        repository::create_bet,
        types::{BetLegRequest, BetRequest, BetSelection},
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
    let name = format!("dash_cat_{tag}");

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

#[tokio::test]
async fn dashboard_queries_are_scoped_to_session_user() {
    let config = Config::from_env();
    let pool = connect_db(&config.database_url)
        .await
        .expect("Failed to connect to test database");

    let tag = unique_tag();
    let user_a = insert_test_user(&pool, "da", &tag).await;
    let user_b = insert_test_user(&pool, "db", &tag).await;
    let category_id = insert_test_category(&pool, &tag).await;
    let today: NaiveDate = Utc::now().date_naive();

    let bet = create_bet(
        &pool,
        user_a,
        &BetRequest {
            stake: Decimal::new(200, 2),
            final_odds: Decimal::new(250, 2),
            final_type: FinalType::Single,
            bookmaker: None,
            tipper: None,
            notes: None,
            freebet: false,
            legs: vec![BetLegRequest {
                category: "soccer".to_string(),
                home_team: "Arsenal".to_string(),
                away_team: "Chelsea".to_string(),
                event_date: today,
                livebet: false,
                odds: Decimal::new(250, 2),
                bet_type: BetType::Moneyline,
                selections: vec![BetSelection {
                    id: "s1".to_string(),
                    selection: "Arsenal".to_string(),
                    result: Some(BetStatus::Won),
                }],
                home_result: None,
                away_result: None,
                result: Some(BetStatus::Won),
            }],
        },
        None,
        None,
        &[category_id],
    )
    .await
    .expect("Failed to create user A bet");

    let summary_a = get_summary_sql(&pool, user_a)
        .await
        .expect("Failed to query user A summary");
    assert_eq!(summary_a.total_bets, 1);

    let recent_a = get_recent_sql(&pool, user_a)
        .await
        .expect("Failed to query user A recent bets");
    assert!(recent_a.iter().any(|b| b.id == bet.id));

    let summary_b = get_summary_sql(&pool, user_b)
        .await
        .expect("Failed to query user B summary");
    assert_eq!(summary_b.total_bets, 0);

    let recent_b = get_recent_sql(&pool, user_b)
        .await
        .expect("Failed to query user B recent bets");
    assert!(recent_b.is_empty());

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
