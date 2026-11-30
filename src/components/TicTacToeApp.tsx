"use client";

import { useState } from "react";
import { GameBoard } from "@/components/GameBoard";
import { OnlineGameBoard } from "@/components/OnlineGameBoard";
import { PlayerSetup } from "@/components/PlayerSetup";
import type { PlayerSymbol, Players, RoomState, Screen } from "@/types/game";

const DEFAULT_PLAYERS: Players = {
  X: "Raghav",
  O: "Deepu",
};

interface TicTacToeAppProps {
  invitedRoomCode?: string;
}

export function TicTacToeApp({ invitedRoomCode }: TicTacToeAppProps) {
  const [screen, setScreen] = useState<Screen>("setup");
  const [players, setPlayers] = useState<Players>(DEFAULT_PLAYERS);
  const [onlineSession, setOnlineSession] = useState<{
    room: RoomState;
    symbol: PlayerSymbol;
  } | null>(null);

  const handleStartLocalGame = (selectedPlayers: Players) => {
    setPlayers(selectedPlayers);
    setScreen("game");
  };

  const handleStartOnlineGame = (room: RoomState, symbol: PlayerSymbol) => {
    setOnlineSession({ room, symbol });
    setScreen("online");
  };

  const handleBackHome = () => {
    setOnlineSession(null);
    if (window.location.search) {
      window.history.replaceState({}, "", "/");
    }
    setScreen("setup");
  };

  return (
    <main className="relative flex-1 flex items-center justify-center overflow-hidden px-4 py-8 sm:py-12">
      {/* Subtle Ambient Background Gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-rose-500/15 blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[34rem] w-[34rem] rounded-full bg-indigo-500/[0.08] blur-[140px]" />
      </div>

      {/* Active Screen */}
      <div className="relative z-10 w-full">
        {screen === "setup" && (
          <PlayerSetup
            initialPlayers={players}
            invitedRoomCode={invitedRoomCode}
            onStartLocalGame={handleStartLocalGame}
            onStartOnlineGame={handleStartOnlineGame}
          />
        )}

        {screen === "game" && (
          <GameBoard players={players} onBackHome={handleBackHome} />
        )}

        {screen === "online" && onlineSession && (
          <OnlineGameBoard
            initialRoom={onlineSession.room}
            mySymbol={onlineSession.symbol}
            onBackHome={handleBackHome}
          />
        )}
      </div>
    </main>
  );
}
