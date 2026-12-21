import styles from "./MiddleSection.module.css";

import { Bet, BetLeg, BetOptions, BetStatus } from "@/lib/types/bets";
import { BET_TYPE_LABELS, getOptionName } from "@/lib/utils/bet-options";

import MatchResult from "./MatchResult";
import NotesButtons from "./NotesButtons";
import SelectionList from "./SelectionList";
import StakeOddsProfit from "./StakeOddsProfit";

type MiddleSectionProps = {
  betLegs: BetLeg[];
  betOptions: BetOptions;
  status: BetStatus;
  bet: Bet;
  onStatusChange: (status: BetStatus) => void;
  isBoss: boolean;
};

export default function MiddleSection({
  betLegs,
  betOptions,
  status,
  bet,
  onStatusChange,
  isBoss,
}: MiddleSectionProps) {
  return (
    <div className={styles.middle_section}>
      <StakeOddsProfit
        stake={bet.stake}
        finalOdds={bet.finalOdds}
        status={status}
      />
      {betLegs.map((b) => (
        <div className={styles.leg} key={b.id}>
          <MatchResult leg={b} />

          <div className={styles.picks}>
            <div className={styles.pick_info}>
              <span>{getOptionName(betOptions.categories, b.categoryId)}</span>
              <span>{BET_TYPE_LABELS[b.betType]}</span>
              <span className={`font-nums`}>{Number(b.odds).toFixed(2)}</span>
            </div>

            <SelectionList key={JSON.stringify(b.selections)} pick={b} />
          </div>
        </div>
      ))}
      <NotesButtons
        notes={bet.notes}
        bet={bet}
        betOptions={betOptions}
        status={status}
        onStatusChange={onStatusChange}
        isBoss={isBoss}
      />
    </div>
  );
}
