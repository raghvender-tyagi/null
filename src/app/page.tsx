import { Suspense } from "react";
import { TicTacToeApp } from "@/components/TicTacToeApp";

interface HomePageProps {
  searchParams: Promise<{ room?: string }>;
}

async function HomeContent({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const invitedRoomCode =
    typeof params.room === "string" ? params.room : undefined;

  return <TicTacToeApp invitedRoomCode={invitedRoomCode} />;
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<TicTacToeApp />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
