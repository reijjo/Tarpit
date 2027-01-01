use super::enums::{BetStatus, BetType, FinalType};
use super::types::{Bet, BetLeg, BetLegRequest, BetRequest, UpdateBetLegRequest, UpdateBetRequest};
use rust_decimal::RoundingStrategy;
use sqlx::types::{Decimal, Json};
use sqlx::{PgPool, Postgres, Transaction};

// ------------
// GET
// ------------
pub async fn find_user_bets(
    db: &PgPool,
    user_id: i64,
    limit: Option<i64>,
) -> Result<Vec<Bet>, sqlx::Error> {
    let mut bets = sqlx::query_as::<_, Bet>(
        "SELECT *
		FROM bets
		WHERE user_id = $1
		ORDER BY created_at DESC, id DESC
		LIMIT $2",
    )
    .bind(user_id)
    .bind(limit)
    .fetch_all(db)
    .await?;

    let bet_ids: Vec<i64> = bets.iter().map(|bet| bet.id).collect();

    let legs = sqlx::query_as::<_, BetLeg>(
        "SELECT *
     FROM bet_legs
     WHERE bet_id = ANY($1)
     ORDER BY id",
    )
    .bind(&bet_ids)
    .fetch_all(db)
    .await?;

    for leg in legs {
        if let Some(bet) = bets.iter_mut().find(|bet| bet.id == leg.bet_id) {
            bet.legs.push(leg);
        }
    }

    Ok(bets)
}

pub async fn find_user_bet_legs(db: &PgPool, user_id: i64) -> Result<Vec<BetLeg>, sqlx::Error> {
    sqlx::query_as::<_, BetLeg>(
        "SELECT bl.*
         FROM bet_legs bl
         JOIN bets b ON b.id = bl.bet_id
         WHERE b.user_id = $1
         ORDER BY bl.id",
    )
    .bind(user_id)
    .fetch_all(db)
    .await
}

// ------------
// POST
// ------------
async fn insert_bet(
    tx: &mut Transaction<'_, Postgres>,
    user_id: i64,
    data: &BetRequest,
    bookmaker_id: Option<i64>,
    tipper_id: Option<i64>,
) -> Result<Bet, sqlx::Error> {
    sqlx::query_as::<_, Bet>(
        "INSERT INTO bets (
			user_id, stake, final_odds, final_type, bookmaker_id, tipper_id, notes, freebet
	)
	VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
	RETURNING *",
    )
    .bind(user_id)
    .bind(data.stake)
    .bind(data.final_odds)
    .bind(&data.final_type)
    .bind(bookmaker_id)
    .bind(tipper_id)
    .bind(&data.notes)
    .bind(data.freebet)
    .fetch_one(&mut **tx)
    .await
}

async fn insert_bet_leg(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    bet_id: i64,
    leg: &BetLegRequest,
    category_id: i64,
) -> Result<BetLeg, sqlx::Error> {
    sqlx::query_as::<_, BetLeg>(
        "INSERT INTO bet_legs (
            bet_id, category_id, home_team, away_team,
            event_date, livebet, odds, bet_type,
            selections, home_result, away_result, result
        )
        VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, $8, $9, $10, $11, $12
        )
        RETURNING *",
    )
    .bind(bet_id)
    .bind(category_id)
    .bind(&leg.home_team)
    .bind(&leg.away_team)
    .bind(leg.event_date)
    .bind(leg.livebet)
    .bind(leg.odds)
    .bind(&leg.bet_type)
    .bind(Json(&leg.selections))
    .bind(leg.home_result)
    .bind(leg.away_result)
    .bind(leg.result.as_ref().unwrap_or(&BetStatus::Pending))
    .fetch_one(&mut **tx)
    .await
}

pub async fn create_bet(
    db: &PgPool,
    user_id: i64,
    data: &BetRequest,
    bookmaker_id: Option<i64>,
    tipper_id: Option<i64>,
    category_ids: &[i64],
) -> Result<Bet, sqlx::Error> {
    let mut tx = db.begin().await?;

    let mut bet = insert_bet(&mut tx, user_id, data, bookmaker_id, tipper_id).await?;

    for (leg, category_id) in data.legs.iter().zip(category_ids.iter()) {
        let saved_leg = insert_bet_leg(&mut tx, bet.id, leg, *category_id).await?;

        bet.legs.push(saved_leg);
    }

    tx.commit().await?;

    Ok(bet)
}

// ------------
// PATCH
// ------------
pub async fn update_bet(
    db: &PgPool,
    user_id: i64,
    bet_id: i64,
    data: &UpdateBetRequest,
    bookmaker_id: Option<Option<i64>>,
    tipper_id: Option<Option<i64>>,
    leg_category_ids: &[Option<i64>],
) -> Result<Bet, sqlx::Error> {
    let mut tx = db.begin().await?;

    let mut bet = sqlx::query_as::<_, Bet>(
        "UPDATE bets
			SET
					stake = COALESCE($3, stake),
					bookmaker_id = CASE WHEN $4 THEN $5 ELSE bookmaker_id END,
					tipper_id = CASE WHEN $6 THEN $7 ELSE tipper_id END,
					status = COALESCE($8, status),
					notes = CASE WHEN $9 THEN $10 ELSE notes END,
					freebet = COALESCE($11, freebet),
					is_pick_of_day = COALESCE($12, is_pick_of_day),
					updated_at = NOW()
			WHERE id = $1 AND user_id = $2
			RETURNING *",
    )
    .bind(bet_id)
    .bind(user_id)
    .bind(data.stake)
    .bind(bookmaker_id.is_some())
    .bind(bookmaker_id.flatten())
    .bind(tipper_id.is_some())
    .bind(tipper_id.flatten())
    .bind(&data.status)
    .bind(data.notes.is_some())
    .bind(data.notes.as_ref().and_then(|notes| notes.as_deref()))
    .bind(data.freebet)
    .bind(data.is_pick_of_day)
    .fetch_one(&mut *tx)
    .await?;

    if let Some(legs) = &data.legs {
        for (leg, &category_id) in legs.iter().zip(leg_category_ids.iter()) {
            update_bet_leg_tx(&mut tx, user_id, bet_id, leg.id, &leg.data, category_id).await?;
        }
    }

    bet.legs = find_bet_legs_tx(&mut tx, user_id, bet_id).await?;

    if let Some(legs) = &data.legs {
        let odds_changed = legs.iter().any(|leg| leg.data.odds.is_some());
        let type_changed = legs.iter().any(|leg| leg.data.bet_type.is_some());

        if odds_changed || type_changed {
            (bet.final_odds, bet.final_type) =
                update_final_odds_and_type_tx(&mut tx, user_id, bet_id, &bet.legs).await?;
        }
    }

    tx.commit().await?;

    Ok(bet)
}

pub async fn update_bet_leg_tx(
    tx: &mut Transaction<'_, Postgres>,
    user_id: i64,
    bet_id: i64,
    leg_id: i64,
    data: &UpdateBetLegRequest,
    category_id: Option<i64>,
) -> Result<BetLeg, sqlx::Error> {
    sqlx::query_as::<_, BetLeg>(
        "UPDATE bet_legs bl
        SET
            category_id = COALESCE($4, bl.category_id),
            home_team = COALESCE($5, bl.home_team),
            away_team = COALESCE($6, bl.away_team),
            event_date = COALESCE($7, bl.event_date),
            livebet = COALESCE($8, bl.livebet),
            odds = COALESCE($9, bl.odds),
            bet_type = COALESCE($10, bl.bet_type),
            selections = COALESCE($11, bl.selections),
            home_result = CASE WHEN $12 THEN $13 ELSE bl.home_result END,
            away_result = CASE WHEN $14 THEN $15 ELSE bl.away_result END,
            result = COALESCE($16, bl.result)
        FROM bets b
        WHERE bl.id = $1
            AND bl.bet_id = $2
            AND b.id = bl.bet_id
            AND b.user_id = $3
        RETURNING bl.*",
    )
    .bind(leg_id)
    .bind(bet_id)
    .bind(user_id)
    .bind(category_id)
    .bind(&data.home_team)
    .bind(&data.away_team)
    .bind(data.event_date)
    .bind(data.livebet)
    .bind(data.odds)
    .bind(&data.bet_type)
    .bind(data.selections.as_ref().map(Json))
    .bind(data.home_result.is_some())
    .bind(data.home_result.flatten())
    .bind(data.away_result.is_some())
    .bind(data.away_result.flatten())
    .bind(&data.result)
    .fetch_one(&mut **tx)
    .await
}

pub async fn update_bet_leg(
    db: &PgPool,
    user_id: i64,
    bet_id: i64,
    leg_id: i64,
    data: &UpdateBetLegRequest,
    category_id: Option<i64>,
) -> Result<BetLeg, sqlx::Error> {
    let mut tx = db.begin().await?;

    let recalculate = data.odds.is_some() || data.bet_type.is_some();

    if recalculate {
        sqlx::query(
            "SELECT id FROM bets
             WHERE id = $1 AND user_id = $2
             FOR UPDATE",
        )
        .bind(bet_id)
        .bind(user_id)
        .fetch_one(&mut *tx)
        .await?;
    }

    let leg = update_bet_leg_tx(&mut tx, user_id, bet_id, leg_id, data, category_id).await?;

    if recalculate {
        let legs = find_bet_legs_tx(&mut tx, user_id, bet_id).await?;

        update_final_odds_and_type_tx(&mut tx, user_id, bet_id, &legs).await?;
    }

    tx.commit().await?;

    Ok(leg)
}

async fn find_bet_legs_tx(
    tx: &mut Transaction<'_, Postgres>,
    user_id: i64,
    bet_id: i64,
) -> Result<Vec<BetLeg>, sqlx::Error> {
    sqlx::query_as::<_, BetLeg>(
        "SELECT bl.*
         FROM bet_legs bl
         JOIN bets b ON b.id = bl.bet_id
         WHERE bl.bet_id = $1 AND b.user_id = $2
         ORDER BY bl.id",
    )
    .bind(bet_id)
    .bind(user_id)
    .fetch_all(&mut **tx)
    .await
}

async fn update_final_odds_and_type_tx(
    tx: &mut Transaction<'_, Postgres>,
    user_id: i64,
    bet_id: i64,
    legs: &[BetLeg],
) -> Result<(Decimal, FinalType), sqlx::Error> {
    let final_odds = calculate_final_odds(legs)
        .ok_or_else(|| sqlx::Error::Protocol("Combined odds overflow".into()))?;

    let final_type = calculate_final_type(legs);

    sqlx::query(
        "UPDATE bets
         SET final_odds = $1, final_type = $2, updated_at = NOW()
         WHERE id = $3 AND user_id = $4",
    )
    .bind(final_odds)
    .bind(&final_type)
    .bind(bet_id)
    .bind(user_id)
    .execute(&mut **tx)
    .await?;

    Ok((final_odds, final_type))
}

fn calculate_final_odds(legs: &[BetLeg]) -> Option<Decimal> {
    let odds = legs
        .iter()
        .try_fold(Decimal::ONE, |total, leg| total.checked_mul(leg.odds))?;

    Some(odds.round_dp_with_strategy(2, RoundingStrategy::MidpointAwayFromZero))
}

fn calculate_final_type(legs: &[BetLeg]) -> FinalType {
    if legs.is_empty() {
        return FinalType::Single;
    }

    if legs
        .iter()
        .all(|leg| matches!(leg.bet_type, BetType::BetBuilder))
    {
        return FinalType::BetBuilder;
    }

    if legs.len() > 1
        && legs
            .iter()
            .all(|leg| matches!(leg.bet_type, BetType::CorrectScore))
    {
        return FinalType::MultipleCorrectScores;
    }

    match legs.len() {
        1 => FinalType::Single,
        2 => FinalType::Double,
        3 => FinalType::Treble,
        4 => FinalType::FourFold,
        _ => FinalType::Parlay5Plus,
    }
}

// ----------
// DELETE
// ----------
pub async fn delete_bet(db: &PgPool, user_id: i64, bet_id: i64) -> Result<bool, sqlx::Error> {
    let result = sqlx::query(
        "DELETE FROM bets
         WHERE id = $1 AND user_id = $2",
    )
    .bind(bet_id)
    .bind(user_id)
    .execute(db)
    .await?;

    Ok(result.rows_affected() > 0)
}

// -----------
// TESTS
// -----------
#[cfg(test)]
#[path = "tests/repository.rs"]
mod tests;
