ALTER TABLE bets DROP CONSTRAINT bets_final_type_check;

ALTER TABLE bets
ADD CONSTRAINT bets_final_type_check CHECK (
    final_type IN (
        'single',
        'double',
        'treble',
        '4_fold',
        'parlay_5_plus',
        'multiple_correct_scores',
        'bet_builder'
    )
);
