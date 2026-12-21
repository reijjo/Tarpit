-- Add down migration script here
ALTER TABLE bets
DROP COLUMN is_pick_of_day;