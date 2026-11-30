"use client";

import { useState } from "react";
import { ArrowLeft, Handshake, RotateCcw, Trophy } from "lucide-react";
import { createEmptyBoard, evaluateBoard } from "@/lib/gameLogic";
import type { BoardState, PlayerSymbol, Players } from "@/types/game";
import { SymbolIcon } from "@/components/SymbolIcon";

interface GameBoardProps {
  players: Players;
  onBackHome: () => void;
}

/** Screen Two: Interactive 3x3 Tic Tac Toe board and match controls. */
export function GameBoard({ players, onBackHome }: GameBoardProps) {
  const [board, setBoard] = useState<BoardState>(() => createEmptyBoard());
  const [currentTurn, setCurrentTurn] = useState<PlayerSymbol>("X");

  const { status, winResult } = evaluateBoard(board);
  const isGameOver = status !== "playing";

  const handleCellClick = (index: number) => {
    if (isGameOver || board[index] !== null) {
      return;
    }

    const nextBoard = [...board];
    nextBoard[index] = currentTurn;
    setBoard(nextBoard);

    const nextEval = evaluateBoard(nextBoard);
    if (nextEval.status === "playing") {
      setCurrentTurn(currentTurn === "X" ? "O" : "X");
    }
  };

  const handlePlayAgain = () => {
    setBoard(createEmptyBoard());
    setCurrentTurn("X");
  };

  const winningCells = new Set(winResult?.line ?? []);

  return (
    <section className="w-full max-w-md mx-auto animate-fade-up">
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-slate-300 transition-all hover:bg-white/[0.08] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <button
          type="button"
          onClick={handlePlayAgain}
          title="Restart round"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-slate-300 transition-all hover:bg-white/[0.08] hover:text-white cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>
      </div>

      {/* Main Glass Card */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {/* Player Cards */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {(["X", "O"] as const).map((symbol) => {
            const isActive = status === "playing" && currentTurn === symbol;
            const isWinner = status === "won" && winResult?.winner === symbol;
            const accentStyles =
              symbol === "X"
                ? isActive || isWinner
                  ? "border-cyan-400/60 bg-cyan-500/10 shadow-[0_0_24px_rgba(34,211,238,0.18)]"
                  : "border-white/10 bg-white/[0.02] opacity-70"
                : isActive || isWinner
                  ? "border-rose-400/60 bg-rose-500/10 shadow-[0_0_24px_rgba(251,113,133,0.18)]"
                  : "border-white/10 bg-white/[0.02] opacity-70";

            return (
              <div
                key={symbol}
                className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 transition-all duration-200 ${accentStyles}`}
              >
                <div
                  className={`flex shrink-0 items-center justify-center w-9 h-9 rounded-xl border ${
                    symbol === "X"
                      ? "bg-cyan-500/15 border-cyan-400/30"
                      : "bg-rose-500/15 border-rose-400/30"
                  }`}
                >
                  <SymbolIcon symbol={symbol} size="sm" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Player {symbol}
                  </p>
                  <p className="truncate text-sm sm:text-base font-bold text-white">
                    {players[symbol]}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Turn / Result Banner */}
        <div
          aria-live="polite"
          className="mb-5 flex items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-center"
        >
          {status === "playing" && (
            <>
              <SymbolIcon symbol={currentTurn} size="sm" />
              <span className="text-sm sm:text-base font-semibold text-slate-100">
                <span
                  className={
                    currentTurn === "X" ? "text-cyan-300" : "text-rose-300"
                  }
                >
                  {players[currentTurn]}
                </span>
                &apos;s Turn
              </span>
            </>
          )}

          {status === "won" && winResult && (
            <div className="flex items-center gap-2.5 animate-pop-in">
              <Trophy className="w-5 h-5 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
              <span className="text-base sm:text-lg font-extrabold text-white">
                <span
                  className={
                    winResult.winner === "X" ? "text-cyan-300" : "text-rose-300"
                  }
                >
                  {players[winResult.winner]}
                </span>{" "}
                Wins!
              </span>
            </div>
          )}

          {status === "draw" && (
            <div className="flex items-center gap-2.5 animate-pop-in">
              <Handshake className="w-5 h-5 text-indigo-300" />
              <span className="text-base sm:text-lg font-extrabold text-slate-100">
                It&apos;s a Draw!
              </span>
            </div>
          )}
        </div>

        {/* 3x3 Board */}
        <div
          role="grid"
          aria-label="Tic Tac Toe Board"
          className="grid grid-cols-3 gap-3 sm:gap-3.5"
        >
          {board.map((cell, index) => {
            const isWinningCell = winningCells.has(index);
            const canClick = !isGameOver && cell === null;

            let cellStyle =
              "border-white/10 bg-slate-900/70 hover:bg-slate-800/80";

            if (status === "won") {
              if (isWinningCell) {
                cellStyle =
                  winResult?.winner === "X"
                    ? "border-cyan-400 bg-cyan-500/20 shadow-[0_0_28px_rgba(34,211,238,0.35)] scale-[1.03]"
                    : "border-rose-400 bg-rose-500/20 shadow-[0_0_28px_rgba(251,113,133,0.35)] scale-[1.03]";
              } else {
                cellStyle = "border-white/5 bg-slate-950/40 opacity-45";
              }
            } else if (canClick) {
              cellStyle =
                currentTurn === "X"
                  ? "border-white/10 bg-slate-900/70 hover:border-cyan-400/45 hover:bg-cyan-500/[0.07] hover:-translate-y-0.5 cursor-pointer"
                  : "border-white/10 bg-slate-900/70 hover:border-rose-400/45 hover:bg-rose-500/[0.07] hover:-translate-y-0.5 cursor-pointer";
            }

            return (
              <button
                key={index}
                type="button"
                role="gridcell"
                disabled={!canClick}
                onClick={() => handleCellClick(index)}
                aria-label={`Cell ${index + 1}${cell ? `, ${cell}` : ", empty"}`}
                className={`group relative aspect-square flex items-center justify-center rounded-2xl border-2 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 ${cellStyle}`}
              >
                {cell ? (
                  <SymbolIcon
                    symbol={cell}
                    size="lg"
                    className="animate-pop-in"
                  />
                ) : (
                  canClick && (
                    <span className="opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                      <SymbolIcon symbol={currentTurn} size="lg" ghost />
                    </span>
                  )
                )}
              </button>
            );
          })}
        </div>

        {/* Post-Game Actions */}
        {isGameOver && (
          <div className="mt-6 flex flex-col sm:flex-row gap-3 animate-fade-up">
            <button
              type="button"
              onClick={handlePlayAgain}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 px-5 py-3.5 text-base font-bold text-slate-950 shadow-[0_10px_28px_rgba(34,211,238,0.28)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.5]" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-5 py-3.5 text-base font-semibold text-slate-200 transition-all hover:bg-white/[0.1] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
