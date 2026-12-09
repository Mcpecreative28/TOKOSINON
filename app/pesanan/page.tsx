import type {Metadata} from "next";
import "../home.css";
import "../sx-pages.css";
import {PublicOrderFeed} from "@/components/public-order-feed";
export const metadata:Metadata={title:"Pesanan Terbaru",description:"Lihat perkembangan pesanan TOKOSINON secara langsung."};
export const dynamic="force-dynamic";
export const runtime="nodejs";
export default function PublicOrders(){return <div className="sx">
 <section className="sx-pagehead"><p className="sx-label">Aktivitas TOKOSINON</p><h1>Pesanan<br/><span>yang sedang berjalan.</span></h1><p className="sx-lede">Lihat perkembangan pesanan secara langsung. Nama dan detail pribadi pelanggan tidak ditampilkan.</p></section>
 <section className="sx-orders"><PublicOrderFeed/></section>
</div>}
