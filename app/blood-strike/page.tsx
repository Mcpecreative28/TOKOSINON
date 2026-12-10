import type {Metadata} from "next";
import {GamePage} from "@/components/game-page";
export const metadata:Metadata={title:"Blood Strike — Layanan"};
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default function BloodStrike(){return <GamePage game="Blood Strike" code="BS" tone="a" maker="NetEase" genre="FPS · Battle Royale" intro="Pilih layanan Battle Royale atau Squad Fight. Semua paket dan harganya bisa kamu periksa sebelum memesan."/>}
