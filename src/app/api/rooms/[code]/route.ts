import { NextResponse } from "next/server";
import { getRoom } from "@/lib/roomStore";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> },
) {
  try {
    const { code } = await context.params;
    const room = await getRoom(code);

    if (!room) {
      return NextResponse.json({ error: "Room not found." }, { status: 404 });
    }

    return NextResponse.json({ room });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch room." },
      { status: 500 },
    );
  }
}
