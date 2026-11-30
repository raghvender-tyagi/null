"use client";

import { useState, type FormEvent } from "react";
import { Globe, Loader2, Play, Sparkles, Users } from "lucide-react";
import type { PlayMode, PlayerSymbol, Players, RoomState } from "@/types/game";
import { SymbolIcon } from "@/components/SymbolIcon";

interface PlayerSetupProps {
  initialPlayers: Players;
  invitedRoomCode?: string;
  onStartLocalGame: (players: Players) => void;
  onStartOnlineGame: (room: RoomState, symbol: PlayerSymbol) => void;
}

/** Screen One: Local Player Selection or Online Room Create/Join. */
export function PlayerSetup({
  initialPlayers,
  invitedRoomCode,
  onStartLocalGame,
  onStartOnlineGame,
}: PlayerSetupProps) {
  const hasInvite = Boolean(invitedRoomCode);
  const [mode, setMode] = useState<PlayMode>(hasInvite ? "online" : "local");
  const [onlineAction, setOnlineAction] = useState<"create" | "join">(
    hasInvite ? "join" : "create",
  );

  const [playerX, setPlayerX] = useState(initialPlayers.X);
  const [playerO, setPlayerO] = useState(initialPlayers.O);
  const [onlineName, setOnlineName] = useState(
    hasInvite ? initialPlayers.O : initialPlayers.X,
  );
  const [roomCode, setRoomCode] = useState(
    invitedRoomCode ? invitedRoomCode.trim().toUpperCase() : "",
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedX = playerX.trim();
  const trimmedO = playerO.trim();
  const isLocalValid = trimmedX.length > 0 && trimmedO.length > 0;

  const handleLocalSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isLocalValid) {
      setError("Please enter names for both players before starting.");
      return;
    }
    setError(null);
    onStartLocalGame({ X: trimmedX, O: trimmedO });
  };

  const handleOnlineSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = onlineName.trim();
    if (!trimmedName) {
      setError("Please enter your name.");
      return;
    }

    if (onlineAction === "join" && roomCode.trim().length < 4) {
      setError("Please enter a valid room code.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (onlineAction === "create") {
        const res = await fetch("/api/rooms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerName: trimmedName }),
        });
        const data = (await res.json()) as {
          room?: RoomState;
          symbol?: PlayerSymbol;
          error?: string;
        };
        if (!res.ok || !data.room || !data.symbol) {
          setError(data.error ?? "Failed to create room.");
          return;
        }
        onStartOnlineGame(data.room, data.symbol);
      } else {
        const code = roomCode.trim().toUpperCase();
        const res = await fetch(`/api/rooms/${encodeURIComponent(code)}/join`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ playerName: trimmedName }),
        });
        const data = (await res.json()) as {
          room?: RoomState;
          symbol?: PlayerSymbol;
          error?: string;
        };
        if (!res.ok || !data.room || !data.symbol) {
          setError(data.error ?? "Failed to join room.");
          return;
        }
        onStartOnlineGame(data.room, data.symbol);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchMode = (nextMode: PlayMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSwitchOnlineAction = (action: "create" | "join") => {
    setOnlineAction(action);
    setOnlineName(action === "create" ? initialPlayers.X : initialPlayers.O);
    setError(null);
  };

  return (
    <section className="w-full max-w-md mx-auto animate-fade-up">
      <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1 text-xs font-medium tracking-wide text-slate-300 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Two-Player Match</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-br from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Tic Tac Toe
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-400">
            Challenge a friend. Make your move.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-slate-950/60 p-1.5 mb-6">
          <button
            type="button"
            onClick={() => handleSwitchMode("local")}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all cursor-pointer ${
              mode === "local"
                ? "bg-white/10 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Same Device</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode("online")}
            className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all cursor-pointer ${
              mode === "online"
                ? "bg-white/10 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>Online Room</span>
          </button>
        </div>

        {mode === "local" ? (
          /* Local Same-Device Form */
          <form onSubmit={handleLocalSubmit} className="space-y-5" noValidate>
            {/* Player 1 (X) */}
            <div>
              <label
                htmlFor="player-x-input"
                className="flex items-center justify-between text-sm font-medium text-slate-300 mb-2"
              >
                <span>Player 1 Name</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/25 px-2.5 py-0.5 text-xs font-semibold text-cyan-300">
                  Plays as
                  <SymbolIcon symbol="X" size="sm" />
                </span>
              </label>
              <div className="relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center justify-center w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-400/20">
                  <SymbolIcon symbol="X" size="sm" />
                </div>
                <input
                  id="player-x-input"
                  type="text"
                  maxLength={24}
                  value={playerX}
                  onChange={(e) => {
                    setPlayerX(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter Player 1 name"
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 pl-14 pr-4 py-3.5 text-base font-medium text-white placeholder:text-slate-500 transition-all focus:outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                />
              </div>
            </div>

            {/* Player 2 (O) */}
            <div>
              <label
                htmlFor="player-o-input"
                className="flex items-center justify-between text-sm font-medium text-slate-300 mb-2"
              >
                <span>Player 2 Name</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 border border-rose-400/25 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                  Plays as
                  <SymbolIcon symbol="O" size="sm" />
                </span>
              </label>
              <div className="relative flex items-center">
                <div className="pointer-events-none absolute left-3.5 flex items-center justify-center w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-400/20">
                  <SymbolIcon symbol="O" size="sm" />
                </div>
                <input
                  id="player-o-input"
                  type="text"
                  maxLength={24}
                  value={playerO}
                  onChange={(e) => {
                    setPlayerO(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter Player 2 name"
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 pl-14 pr-4 py-3.5 text-base font-medium text-white placeholder:text-slate-500 transition-all focus:outline-none focus:border-rose-400/60 focus:ring-2 focus:ring-rose-400/20"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="text-sm font-medium text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5 text-center"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="group relative w-full mt-2 inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 px-6 py-4 text-base font-bold text-slate-950 shadow-[0_10px_30px_rgba(34,211,238,0.28)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Play className="w-5 h-5 fill-slate-950 transition-transform group-hover:scale-110" />
              <span>Start Game</span>
            </button>
          </form>
        ) : (
          /* Online Room Form */
          <form onSubmit={handleOnlineSubmit} className="space-y-5" noValidate>
            {/* Create vs Join Toggle */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSwitchOnlineAction("create")}
                className={`rounded-xl border py-2 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  onlineAction === "create"
                    ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-300"
                    : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200"
                }`}
              >
                Create Room (X)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchOnlineAction("join")}
                className={`rounded-xl border py-2 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  onlineAction === "join"
                    ? "border-rose-400/50 bg-rose-500/15 text-rose-300"
                    : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200"
                }`}
              >
                Join Room (O)
              </button>
            </div>

            {/* Your Name */}
            <div>
              <label
                htmlFor="online-name-input"
                className="flex items-center justify-between text-sm font-medium text-slate-300 mb-2"
              >
                <span>Your Name</span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    onlineAction === "create"
                      ? "bg-cyan-500/10 border-cyan-400/25 text-cyan-300"
                      : "bg-rose-500/10 border-rose-400/25 text-rose-300"
                  }`}
                >
                  Plays as
                  <SymbolIcon
                    symbol={onlineAction === "create" ? "X" : "O"}
                    size="sm"
                  />
                </span>
              </label>
              <div className="relative flex items-center">
                <div
                  className={`pointer-events-none absolute left-3.5 flex items-center justify-center w-8 h-8 rounded-xl border ${
                    onlineAction === "create"
                      ? "bg-cyan-500/10 border-cyan-400/20"
                      : "bg-rose-500/10 border-rose-400/20"
                  }`}
                >
                  <SymbolIcon
                    symbol={onlineAction === "create" ? "X" : "O"}
                    size="sm"
                  />
                </div>
                <input
                  id="online-name-input"
                  type="text"
                  maxLength={24}
                  value={onlineName}
                  onChange={(e) => {
                    setOnlineName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter your name"
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 pl-14 pr-4 py-3.5 text-base font-medium text-white placeholder:text-slate-500 transition-all focus:outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20"
                />
              </div>
            </div>

            {/* Room Code Input (when joining) */}
            {onlineAction === "join" && (
              <div>
                <label
                  htmlFor="room-code-input"
                  className="block text-sm font-medium text-slate-300 mb-2"
                >
                  Room Code
                </label>
                <input
                  id="room-code-input"
                  type="text"
                  maxLength={8}
                  value={roomCode}
                  onChange={(e) => {
                    setRoomCode(e.target.value.toUpperCase());
                    if (error) setError(null);
                  }}
                  placeholder="e.g. K7M2P9"
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3.5 text-center font-mono text-lg font-bold tracking-[0.25em] uppercase text-white placeholder:text-slate-500 placeholder:tracking-normal placeholder:font-sans placeholder:text-base transition-all focus:outline-none focus:border-rose-400/60 focus:ring-2 focus:ring-rose-400/20"
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="text-sm font-medium text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3.5 py-2.5 text-center"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full mt-2 inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 px-6 py-4 text-base font-bold text-slate-950 shadow-[0_10px_30px_rgba(34,211,238,0.28)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Globe className="w-5 h-5" />
              )}
              <span>
                {onlineAction === "create" ? "Create Room" : "Join Room"}
              </span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
