import type {Metadata} from "next";
import {GamePage} from "@/components/game-page";
export const metadata:Metadata={title:"Echocalypse — Layanan"};
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default function Echocalypse(){return <GamePage game="Echocalypse" code="EC" tone="b" maker="Yoozoo" genre="RPG · Strategi" intro="Pilih layanan sesuai server Original atau SEA. Periksa paket yang tersedia sebelum melanjutkan pesanan."/>}
