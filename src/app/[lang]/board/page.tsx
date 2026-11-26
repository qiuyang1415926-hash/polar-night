import type { LangParams } from "@/lib/i18n-server";
import { BoardView, boardMetadata } from "./board-view";
export const generateMetadata = boardMetadata;
export default function Board({ params }: { params: LangParams }) { return <BoardView params={params} />; }
