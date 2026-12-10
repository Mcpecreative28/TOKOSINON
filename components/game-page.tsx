import {OrderPanel} from "@/components/order-panel";
import {getCatalog} from "@/lib/catalog-data";
import {getSiteSettings} from "@/lib/settings-data";
import {rupiah,type CatalogProduct} from "@/lib/catalog";
import "../app/home.css";
import "../app/sx-game.css";

type Props={game:CatalogProduct["game"];code:string;tone:"a"|"b";maker:string;genre:string;intro:string};

export async function GamePage({game,code,tone,maker,genre,intro}:Props){
  const [catalog,settings]=await Promise.all([getCatalog(),getSiteSettings()]);
  const items=catalog.filter(p=>p.game===game);
  const image=items.find(i=>i.imageUrl)?.imageUrl;
  const prices=items.flatMap(i=>i.tiers.map(t=>t.finalPrice??t.price));
  const from=prices.length?Math.min(...prices):null;
  const tiers=items.reduce((n,i)=>n+i.tiers.length,0);
  return <div className="sx">
    <section className={"sx-game-hero sx-"+tone} style={image?{backgroundImage:`linear-gradient(90deg,rgba(2,18,36,.88),rgba(2,18,36,.35)),url("${image}")`}:undefined}>
      <p className="sx-label">{maker} · {genre}</p>
      <h1>{game}</h1>
      <p className="sx-lede">{intro}</p>
      <ul className="sx-game-facts"><li><b>{items.length}</b> layanan</li><li><b>{tiers}</b> paket</li>{from!==null&&<li>mulai <b>{rupiah(from)}</b></li>}</ul>
      <nav className="sx-game-jump" aria-label="Layanan">{items.map(i=><a key={i.id??i.slug} href={"#"+i.slug}>{i.name}</a>)}</nav>
    </section>
    <section className="sx-svc">
      <div className="sx-svc-list">
        {items.length===0&&<p className="sx-svc-empty">Layanan belum tersedia.</p>}
        {items.map((p,i)=><article className="sx-svc-card" id={p.slug} key={p.id??p.slug}>
          <header><span>{String(i+1).padStart(2,"0")}</span><div><h2>{p.name}</h2>{p.region&&<small>Server {p.region}</small>}</div></header>
          {p.description&&<p>{p.description}</p>}
          <div className="sx-tiers">{p.tiers.map((t,j)=><div className="sx-tier" key={t.id??t.label+"-"+j}>
            <span>{[t.label,t.seasonPhase].filter(Boolean).join(" / ")}{t.discountBadge&&<em>{t.discountBadge}</em>}</span>
            <b>{rupiah(t.finalPrice??t.price)}{t.discountAmount?<del>{rupiah(t.price)}</del>:null}</b>
          </div>)}</div>
        </article>)}
      </div>
      <aside className="sx-svc-side"><OrderPanel game={game} items={items} whatsappNumber={settings.whatsappNumber}/></aside>
    </section>
  </div>;
}
