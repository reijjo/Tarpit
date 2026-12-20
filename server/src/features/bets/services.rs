use super::validators::validate_selections;
use super::{
    bookmakers::repository::find_user_bookmakers,
    categories::repository::find_user_categories,
    repository::{
        create_bet, delete_bet, find_user_bet_legs, find_user_bets, update_bet, update_bet_leg,
    },
    tippers::repository::find_user_tippers,
    types::{
        Bet, BetLeg, BetLegRequest, BetOptions, BetRequest, UpdateBetLegRequest, UpdateBetRequest,
    },
};
use crate::errors::{AppError, ErrorDetails};
use crate::features::bets::bookmakers::repository::find_or_create_user_bookmaker;
use crate::features::bets::categories::repository::find_or_create_user_category;
use crate::features::bets::tippers::repository::find_or_create_user_tipper;

use sqlx::PgPool;

pub async fn get_user_bets(
    db: &PgPool,
    user_id: i64,
    limit: Option<i64>,
) -> Result<Vec<Bet>, AppError> {
    let bets = find_user_bets(db, user_id, limit).await.map_err(|err| {
        tracing::error!("Failed to fetch bets: {err}");

        AppError::Internal(ErrorDetails {
            error: "DATABASE_ERROR".to_string(),
            message: Some("Failed to fetch bets".to_string()),
        })
    })?;

    Ok(bets)
}

pub async fn create_user_bet(
    db: &PgPool,
    user_id: i64,
    data: &BetRequest,
) -> Result<Bet, AppError> {
    let bookmaker_id = resolve_bookmaker(db, user_id, data.bookmaker.as_deref()).await?;

    let tipper_id = resolve_tipper(db, user_id, data.tipper.as_deref()).await?;

    let category_ids = resolve_categories(db, user_id, &data.legs).await?;

    let bet = create_bet(db, user_id, data, bookmaker_id, tipper_id, &category_ids).await?;

    Ok(bet)
}

pub async fn update_user_bet(
    db: &PgPool,
    user_id: i64,
    bet_id: i64,
    data: &UpdateBetRequest,
) -> Result<Bet, AppError> {
    let bookmaker_id = match &data.bookmaker {
        Some(Some(name)) if !name.trim().is_empty() => {
            Some(resolve_bookmaker(db, user_id, Some(name)).await?)
        }
        Some(_) => Some(None),
        None => {
            validate_bookmaker(db, user_id, data.bookmaker_id.flatten()).await?;
            data.bookmaker_id
        }
    };

    let tipper_id = match &data.tipper {
        Some(Some(name)) if !name.trim().is_empty() => {
            Some(resolve_tipper(db, user_id, Some(name)).await?)
        }
        Some(_) => Some(None),
        None => {
            validate_tipper(db, user_id, data.tipper_id.flatten()).await?;
            data.tipper_id
        }
    };

    let mut leg_category_ids = Vec::new();

    if let Some(legs) = &data.legs {
        let existing_legs = find_user_bet_legs(db, user_id).await?;
        leg_category_ids.reserve(legs.len());

        for leg in legs {
            validate_score(&leg.data)?;
            leg_category_ids.push(resolve_leg_category_id(db, user_id, &leg.data).await?);

            if leg.data.bet_type.is_some() || leg.data.selections.is_some() {
                let existing_leg = existing_legs
                    .iter()
                    .find(|l| l.id == leg.id && l.bet_id == bet_id)
                    .ok_or_else(|| {
                        AppError::NotFound(ErrorDetails {
                            error: "BET_LEG_NOT_FOUND".to_string(),
                            message: Some("Bet leg not found.".to_string()),
                        })
                    })?;

                validate_leg_selections(existing_leg, &leg.data)?;
            }
        }
    }

    let bet = update_bet(
        db,
        user_id,
        bet_id,
        data,
        bookmaker_id,
        tipper_id,
        &leg_category_ids,
    )
    .await
    .map_err(|error| {
        if let sqlx::Error::RowNotFound = &error {
            return AppError::NotFound(ErrorDetails {
                error: "BET_NOT_FOUND".to_string(),
                message: Some("Bet not found.".to_string()),
            });
        }

        tracing::error!("Failed to update bet: {error}");

        AppError::Internal(ErrorDetails {
            error: "DATABASE_ERROR".to_string(),
            message: Some("Unable to update bet.".to_string()),
        })
    })?;

    Ok(bet)
}

pub async fn update_user_bet_leg(
    db: &PgPool,
    user_id: i64,
    bet_id: i64,
    leg_id: i64,
    data: &UpdateBetLegRequest,
) -> Result<BetLeg, AppError> {
    validate_score(data)?;
    let category_id = resolve_leg_category_id(db, user_id, data).await?;

    if data.bet_type.is_some() || data.selections.is_some() {
        let legs = find_user_bet_legs(db, user_id).await?;

        let leg = legs
            .iter()
            .find(|leg| leg.id == leg_id && leg.bet_id == bet_id)
            .ok_or_else(|| {
                AppError::NotFound(ErrorDetails {
                    error: "BET_LEG_NOT_FOUND".to_string(),
                    message: Some("Bet leg not found.".to_string()),
                })
            })?;

        validate_leg_selections(leg, data)?;
    }

    let leg = update_bet_leg(db, user_id, bet_id, leg_id, data, category_id)
        .await
        .map_err(|error| {
            if let sqlx::Error::RowNotFound = &error {
                return AppError::NotFound(ErrorDetails {
                    error: "BET_LEG_NOT_FOUND".to_string(),
                    message: Some("Bet leg not found.".to_string()),
                });
            }

            tracing::error!("Failed to update bet leg: {error}");

            AppError::Internal(ErrorDetails {
                error: "DATABASE_ERROR".to_string(),
                message: Some("Unable to update bet leg.".to_string()),
            })
        })?;

    Ok(leg)
}

pub async fn delete_user_bet(db: &PgPool, user_id: i64, bet_id: i64) -> Result<(), AppError> {
    let deleted = delete_bet(db, user_id, bet_id).await?;

    if !deleted {
        return Err(AppError::NotFound(ErrorDetails {
            error: "BET_NOT_FOUND".to_string(),
            message: Some("Bet not found.".to_string()),
        }));
    }

    Ok(())
}
// ------------
// Helpers
// ------------

async fn resolve_bookmaker(
    db: &PgPool,
    user_id: i64,
    name: Option<&str>,
) -> Result<Option<i64>, AppError> {
    let Some(name) = name else {
        return Ok(None);
    };

    let name = name.trim().to_lowercase();

    let (id, _) = find_or_create_user_bookmaker(db, user_id, &name).await?;

    Ok(Some(id))
}

async fn resolve_tipper(
    db: &PgPool,
    user_id: i64,
    name: Option<&str>,
) -> Result<Option<i64>, AppError> {
    let Some(name) = name else {
        return Ok(None);
    };

    let name = name.trim().to_lowercase();

    let (id, _) = find_or_create_user_tipper(db, user_id, &name).await?;

    Ok(Some(id))
}

async fn resolve_category(
    db: &PgPool,
    user_id: i64,
    name: Option<&str>,
) -> Result<Option<i64>, AppError> {
    let Some(name) = name else {
        return Ok(None);
    };

    let name = name.trim().to_lowercase();

    let (id, _) = find_or_create_user_category(db, user_id, &name).await?;

    Ok(Some(id))
}

async fn resolve_leg_category_id(
    db: &PgPool,
    user_id: i64,
    data: &UpdateBetLegRequest,
) -> Result<Option<i64>, AppError> {
    match &data.category {
        Some(name) if !name.trim().is_empty() => resolve_category(db, user_id, Some(name)).await,
        _ => {
            validate_category(db, user_id, data.category_id).await?;
            Ok(data.category_id)
        }
    }
}

async fn resolve_categories(
    db: &PgPool,
    user_id: i64,
    legs: &[BetLegRequest],
) -> Result<Vec<i64>, AppError> {
    let mut ids = Vec::with_capacity(legs.len());

    for leg in legs {
        let name = leg.category.trim().to_lowercase();

        let (id, _) = find_or_create_user_category(db, user_id, &name).await?;

        ids.push(id);
    }

    Ok(ids)
}

pub async fn get_user_bet_options(db: &PgPool, user_id: i64) -> Result<BetOptions, AppError> {
    let categories = find_user_categories(db, user_id).await?;
    let bookmakers = find_user_bookmakers(db, user_id).await?;
    let tippers = find_user_tippers(db, user_id).await?;

    Ok(BetOptions {
        categories,
        bookmakers,
        tippers,
    })
}

async fn validate_bookmaker(
    db: &PgPool,
    user_id: i64,
    bookmaker_id: Option<i64>,
) -> Result<(), AppError> {
    let Some(bookmaker_id) = bookmaker_id else {
        return Ok(());
    };

    let bookmakers = find_user_bookmakers(db, user_id).await?;

    if !bookmakers
        .iter()
        .any(|bookmaker| bookmaker.id == bookmaker_id)
    {
        return Err(AppError::BadRequest(ErrorDetails {
            error: "INVALID_BOOKMAKER".to_string(),
            message: Some("Invalid bookmaker.".to_string()),
        }));
    }

    Ok(())
}

async fn validate_tipper(
    db: &PgPool,
    user_id: i64,
    tipper_id: Option<i64>,
) -> Result<(), AppError> {
    let Some(tipper_id) = tipper_id else {
        return Ok(());
    };

    let tippers = find_user_tippers(db, user_id).await?;

    if !tippers.iter().any(|tipper| tipper.id == tipper_id) {
        return Err(AppError::BadRequest(ErrorDetails {
            error: "INVALID_TIPPER".to_string(),
            message: Some("Invalid tipper.".to_string()),
        }));
    }

    Ok(())
}

async fn validate_category(
    db: &PgPool,
    user_id: i64,
    category_id: Option<i64>,
) -> Result<(), AppError> {
    let Some(category_id) = category_id else {
        return Ok(());
    };

    let categories = find_user_categories(db, user_id).await?;

    if !categories.iter().any(|category| category.id == category_id) {
        return Err(AppError::BadRequest(ErrorDetails {
            error: "INVALID_CATEGORY".to_string(),
            message: Some("Invalid category.".to_string()),
        }));
    }

    Ok(())
}

fn validate_score(data: &UpdateBetLegRequest) -> Result<(), AppError> {
    if data.home_result.is_some() != data.away_result.is_some()
        || data.home_result.flatten().is_some() != data.away_result.flatten().is_some()
    {
        return Err(AppError::BadRequest(ErrorDetails {
            error: "INVALID_SCORE".to_string(),
            message: Some("Both results or no results at all, thanks.".to_string()),
        }));
    }

    Ok(())
}

fn validate_leg_selections(leg: &BetLeg, data: &UpdateBetLegRequest) -> Result<(), AppError> {
    let bet_type = data.bet_type.as_ref().unwrap_or(&leg.bet_type);
    let selections = data.selections.as_ref().unwrap_or(&leg.selections);

    validate_selections(bet_type, selections).map_err(|error| {
        AppError::BadRequest(ErrorDetails {
            error: error.code.to_string(),
            message: error.message.map(|message| message.into_owned()),
        })
    })
}
