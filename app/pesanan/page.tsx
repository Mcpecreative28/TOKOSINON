import type {Metadata} from "next";
import {PublicOrderFeed} from "@/components/public-order-feed";
export const metadata:Metadata={title:"Pesanan Terbaru",description:"Lihat perkembangan pesanan TOKOSINON secara langsung."};
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default function PublicOrders(){return <main className="subpage public-orders-page"><div className="public-orders-hero"><p className="eyebrow">AKTIVITAS TOKOSINON</p><h1>PESANAN<br/><em>BERJALAN.</em></h1><p>Lihat pesanan yang sedang berjalan. Nama dan detail pribadi pelanggan tidak ditampilkan.</p></div><PublicOrderFeed/></main>}
