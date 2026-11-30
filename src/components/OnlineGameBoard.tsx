"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Handshake,
  Loader2,
  RotateCcw,
  Trophy,
  Wifi,
} from "lucide-react";
import { evaluateBoard } from "@/lib/gameLogic";
import type { PlayerSymbol, RoomState } from "@/types/game";
import { SymbolIcon } from "@/components/SymbolIcon";

interface OnlineGameBoardProps {
  initialRoom: RoomState;
  mySymbol: PlayerSymbol;
  onBackHome: () => void;
}

const POLL_INTERVAL_MS = 1200;

/** Online two-player Tic Tac Toe board synchronized via room API polling. */
export function OnlineGameBoard({
  initialRoom,
  mySymbol,
  onBackHome,
}: OnlineGameBoardProps) {
  const [room, setRoom] = useState<RoomState>(initialRoom);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    isSubmittingRef.current = isSubmitting;
  }, [isSubmitting]);

  useEffect(() => {
    let isMounted = true;

    const pollRoom = async () => {
      if (isSubmittingRef.current) return;
      try {
        const res = await fetch(`/api/rooms/${room.code}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { room: RoomState };
        if (isMounted && data.room) {
          setRoom(data.room);
        }
      } catch {
        // Ignore transient polling errors
      }
    };

    const intervalId = setInterval(pollRoom, POLL_INTERVAL_MS);
    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [room.code]);

  const { status, winResult } = evaluateBoard(room.board);
  const isGameOver = status !== "playing";
  const isWaitingForOpponent = room.players.O === null;
  const isMyTurn =
    !isWaitingForOpponent && !isGameOver && room.currentTurn === mySymbol;

  const handleCellClick = async (index: number) => {
    if (!isMyTurn || room.board[index] !== null || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/rooms/${room.code}/move`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ index, symbol: mySymbol }),
      });
      const data = (await res.json()) as { room?: RoomState; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not make move.");
        return;
      }
      if (data.room) {
        setRoom(data.room);
      }
    } catch {
      setError("Network error while sending move.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/rooms/${room.code}/reset`, {
        method: "POST",
      });
      const data = (await res.json()) as { room?: RoomState; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not reset round.");
        return;
      }
      if (data.room) {
        setRoom(data.room);
      }
    } catch {
      setError("Network error while resetting.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyInvite = async () => {
    const inviteUrl = `${window.location.origin}/?room=${room.code}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const winningCells = new Set(winResult?.line ?? []);

  return (
    <section className="w-full max-w-md mx-auto animate-fade-up">
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-4">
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
          onClick={handleReset}
          disabled={isSubmitting || isWaitingForOpponent}
          title="Restart round"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-slate-300 transition-all hover:bg-white/[0.08] hover:text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>
      </div>

      {/* Room Code & Invite Bar */}
      <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-emerald-400" />
          <span className="text-xs uppercase tracking-wider text-slate-400">
            Room
          </span>
          <span className="font-mono text-sm font-bold tracking-widest text-white">
            {room.code}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopyInvite}
          className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition-all hover:bg-cyan-500/20 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Copied Link!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Invite</span>
            </>
          )}
        </button>
      </div>

      {/* Main Glass Card */}
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {/* Player Cards */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {(["X", "O"] as const).map((symbol) => {
            const name = room.players[symbol];
            const isYou = symbol === mySymbol;
            const isActive =
              !isWaitingForOpponent &&
              status === "playing" &&
              room.currentTurn === symbol;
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
                    {isYou ? `You (${symbol})` : `Player ${symbol}`}
                  </p>
                  <p className="truncate text-sm sm:text-base font-bold text-white">
                    {name ?? "Waiting..."}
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
          {isWaitingForOpponent ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
              <span className="text-sm font-medium text-slate-300">
                Share the invite link or code{" "}
                <span className="font-mono font-bold text-white">
                  {room.code}
                </span>
              </span>
            </>
          ) : status === "playing" ? (
            <>
              <SymbolIcon symbol={room.currentTurn} size="sm" />
              <span className="text-sm sm:text-base font-semibold text-slate-100">
                {isMyTurn ? (
                  <span
                    className={
                      mySymbol === "X" ? "text-cyan-300" : "text-rose-300"
                    }
                  >
                    Your Turn
                  </span>
                ) : (
                  <>
                    <span
                      className={
                        room.currentTurn === "X"
                          ? "text-cyan-300"
                          : "text-rose-300"
                      }
                    >
                      {room.players[room.currentTurn]}
                    </span>
                    &apos;s Turn
                  </>
                )}
              </span>
            </>
          ) : status === "won" && winResult ? (
            <div className="flex items-center gap-2.5 animate-pop-in">
              <Trophy className="w-5 h-5 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
              <span className="text-base sm:text-lg font-extrabold text-white">
                <span
                  className={
                    winResult.winner === "X" ? "text-cyan-300" : "text-rose-300"
                  }
                >
                  {room.players[winResult.winner]}
                </span>{" "}
                Wins!
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 animate-pop-in">
              <Handshake className="w-5 h-5 text-indigo-300" />
              <span className="text-base sm:text-lg font-extrabold text-slate-100">
                It&apos;s a Draw!
              </span>
            </div>
          )}
        </div>

        {/* Error Banner */}
        {error && (
          <p
            role="alert"
            className="mb-4 text-xs font-medium text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2 text-center"
          >
            {error}
          </p>
        )}

        {/* 3x3 Board */}
        <div
          role="grid"
          aria-label="Tic Tac Toe Board"
          className="grid grid-cols-3 gap-3 sm:gap-3.5"
        >
          {room.board.map((cell, index) => {
            const isWinningCell = winningCells.has(index);
            const canClick = isMyTurn && cell === null && !isSubmitting;

            let cellStyle =
              "border-white/10 bg-slate-900/70";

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
                mySymbol === "X"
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
                      <SymbolIcon symbol={mySymbol} size="lg" ghost />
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
              onClick={handleReset}
              disabled={isSubmitting}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 px-5 py-3.5 text-base font-bold text-slate-950 shadow-[0_10px_28px_rgba(34,211,238,0.28)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-50"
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
