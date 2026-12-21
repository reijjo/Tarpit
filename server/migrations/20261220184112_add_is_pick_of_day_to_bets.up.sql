-- Add up migration script here
ALTER TABLE bets
ADD COLUMN is_pick_of_day BOOLEAN NOT NULL DEFAULT FALSE;