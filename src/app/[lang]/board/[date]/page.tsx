import { notFound } from "next/navigation";
import { BoardView, boardMetadata } from "../board-view";
export const generateMetadata = boardMetadata;
/** An earlier day of the board. Each day is its own address, so it is cached at the edge like any page. */
export default async function BoardDay({ params }: { params: Promise<{ lang: string; date: string }> }) {
  const { date } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();
  return <BoardView params={params} date={date} />;
}

/** Built on first visit, then kept at the edge like every other page (empty list: none are built ahead). */
export const dynamicParams = true;
export function generateStaticParams() { return []; }
