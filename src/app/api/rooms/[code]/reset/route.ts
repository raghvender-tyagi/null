import { NextResponse } from "next/server";
import { createEmptyBoard } from "@/lib/gameLogic";
import { getRoom, saveRoom } from "@/lib/roomStore";

export async function POST(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const { code } = await context.params;
    const room = await getRoom(code);

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    room.board = createEmptyBoard();
    room.currentTurn = "X";
    room.updatedAt = Date.now();
    await saveRoom(room);

    return NextResponse.json({ room });
  } catch {
    return NextResponse.json(
      { error: "Failed to reset room." },
      { status: 500 },
    );
  }
}
