import { NextResponse } from "next/server";
import { getRoom, saveRoom } from "@/lib/roomStore";

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const { code } = await context.params;
    const body = (await request.json()) as { playerName?: string };
    const playerName = body.playerName?.trim() ?? "";

    if (!playerName) {
      return NextResponse.json(
        { error: "Please enter your name." },
        { status: 400 },
      );
    }

    const room = await getRoom(code);
    if (!room) {
      return NextResponse.json(
        { error: "Room not found. Check the code and try again." },
        { status: 404 },
      );
    }

    if (room.players.O !== null) {
      return NextResponse.json(
        { error: "This room is already full." },
        { status: 409 },
      );
    }

    room.players.O = playerName.slice(0, 24);
    room.updatedAt = Date.now();
    await saveRoom(room);

    return NextResponse.json({ room, symbol: "O" });
  } catch {
    return NextResponse.json(
      { error: "Failed to join room." },
      { status: 500 },
    );
  }
}
