import { NextResponse } from "next/server";
import { createEmptyBoard } from "@/lib/gameLogic";
import {
  generateRoomCode,
  getRoom,
  isPersistentStoreConfigured,
  saveRoom,
} from "@/lib/roomStore";
import type { RoomState } from "@/types/game";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { playerName?: string };
    const playerName = body.playerName?.trim() ?? "";

    if (!playerName) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 },
      );
    }

    let code = generateRoomCode();
    for (let attempt = 0; attempt < 5; attempt++) {
      const existing = await getRoom(code);
      if (!existing) break;
      code = generateRoomCode();
    }

    const room: RoomState = {
      code,
      players: {
        X: playerName.slice(0, 24),
        O: null,
      },
      board: createEmptyBoard(),
      currentTurn: "X",
      updatedAt: Date.now(),
    };

    await saveRoom(room);

    return NextResponse.json(
      {
        room,
        symbol: "X",
        persistentStore: isPersistentStoreConfigured(),
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create room." },
      { status: 500 },
    );
  }
}
