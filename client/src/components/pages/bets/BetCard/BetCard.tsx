"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { updateBet } from "@/lib/actions/bets/bets";
import type { Bet, BetOptions, BetStatus } from "@/lib/types/bets";

import BigCard from "./BigCard/BigCard";
import SmallCard from "./SmallCard/SmallCard";

type BetCardProps = {
  bet: Bet;
  betOptions: BetOptions;
  isBoss: boolean;
};

export default function BetCard({ bet, betOptions, isBoss }: BetCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState(bet.status);
  const statusStyle =
    status === "half_won" ? "won" : status === "half_lost" ? "lost" : status;

  const router = useRouter();

  const handleStatusChange = async (newStatus: BetStatus) => {
    const res = await updateBet(bet.id, { status: newStatus });

    if (!res.success) {
      console.error(res.error);
      return;
    }

    setStatus(res.data.status);
    router.refresh();
  };

  return (
    <>
      {!isOpen ? (
        <SmallCard
          onOpen={() => setIsOpen(true)}
          onStatusChange={handleStatusChange}
          stake={bet.stake}
          legs={bet.legs}
          odds={bet.finalOdds}
          status={status}
          statusStyle={statusStyle}
        />
      ) : (
        <BigCard
          bet={bet}
          betOptions={betOptions}
          status={status}
          statusStyle={statusStyle}
          onStatusChange={handleStatusChange}
          onClose={() => setIsOpen(false)}
          isBoss={isBoss}
        />
      )}
    </>
  );
}
