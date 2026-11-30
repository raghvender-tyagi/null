import { NextResponse } from "next/server";
import { evaluateBoard } from "@/lib/gameLogic";
import { getRoom, saveRoom } from "@/lib/roomStore";
import type { PlayerSymbol } from "@/types/game";

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const { code } = await context.params;
    const body = (await request.json()) as {
      index?: number;
      symbol?: PlayerSymbol;
    };

    const { index, symbol } = body;

    if (
      typeof index !== "number" ||
      index < 0 ||
      index > 8 ||
      (symbol !== "X" && symbol !== "O")
    ) {
      return NextResponse.json({ error: "Invalid move." }, { status: 400 });
    }

    const room = await getRoom(code);
    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    if (room.players.O === null) {
      return NextResponse.json(
        { error: "Waiting for Player O to join." },
        { status: 400 },
      );
    }

    const currentEval = evaluateBoard(room.board);
    if (currentEval.status !== "playing") {
      return NextResponse.json(
        { error: "Game is already finished." },
        { status: 400 },
      );
    }

    if (room.currentTurn !== symbol) {
      return NextResponse.json(
        { error: "It is not your turn." },
        { status: 409 },
      );
    }

    if (room.board[index] !== null) {
      return NextResponse.json(
        { error: "Cell is already occupied." },
        { status: 409 },
      );
    }

    room.board[index] = symbol;
    const nextEval = evaluateBoard(room.board);
    if (nextEval.status === "playing") {
      room.currentTurn = symbol === "X" ? "O" : "X";
    }
    room.updatedAt = Date.now();

    await saveRoom(room);
    return NextResponse.json({ room });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit move." },
      { status: 500 },
    );
  }
}
