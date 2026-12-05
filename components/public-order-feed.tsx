"use client";

import {useEffect,useRef,useState} from "react";
import {Activity,Clock3,RefreshCw} from "lucide-react";

type PublicOrder={code:string;game:string;service:string;tier:string;status:string;statusLabel:string;createdAt:string;updatedAt:string};
const stages=["pending","confirmed","in_progress","completed"];
const dateFormat=new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"Asia/Jakarta"});

function progress(status:string) {
  if(status==="cancelled") return -1;
  return stages.indexOf(status);
}

export function PublicOrderFeed() {
  const [orders,setOrders]=useState<PublicOrder[]>([]);
  const [loading,setLoading]=useState(true);
  const [refreshing,setRefreshing]=useState(false);
  const [error,setError]=useState("");
  const [updatedAt,setUpdatedAt]=useState("");
  const requestInFlight=useRef(false);
  async function refresh() {
    if(requestInFlight.current) return;
    requestInFlight.current=true;
    setRefreshing(true);
    try {
      const response=await fetch("/api/public-orders",{cache:"no-store"});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error??"Pesanan belum dapat dimuat.");
      setOrders(data.orders??[]);
      setUpdatedAt(data.updatedAt??"");
      setError("");
    } catch(e) {
      setError(e instanceof Error?e.message:"Koneksi sedang bermasalah.");
    } finally {
      setLoading(false);
      setRefreshing(false);
      requestInFlight.current=false;
    }
  }
  useEffect(()=>{
    void refresh();
    const timer=window.setInterval(()=>void refresh(),20000);
    return ()=>window.clearInterval(timer);
  },[]);
  return <section className="public-order-feed" aria-label="Aktivitas pesanan terbaru">
    <div className="public-feed-top"><div><span className="feed-live"><i/> PEMBARUAN OTOMATIS</span><h2>Pesanan terbaru</h2><p>Aktivitas pesanan yang masuk dalam 30 hari terakhir.</p></div><button className="public-feed-refresh" type="button" onClick={()=>void refresh()} disabled={refreshing} aria-label={refreshing?"Memperbarui pesanan":"Perbarui daftar pesanan"} title="Perbarui pesanan"><RefreshCw size={18} className={refreshing?"is-refreshing":""}/></button></div>
    {error?<p className="public-feed-error" role="status">{error}</p>:null}
    {loading?<div className="public-feed-empty">Memuat aktivitas pesanan…</div>:orders.length===0?<div className="public-feed-empty">Belum ada pesanan yang bisa ditampilkan.</div>:<div className="public-feed-list">{orders.map((order,index)=>{
      const stage=progress(order.status);
      return <article className="public-order-item" key={order.code}>
        <div className="public-order-index">{String(index+1).padStart(2,"0")}</div>
        <div className="public-order-main"><div className="public-order-meta"><b>{order.code}</b><time>{dateFormat.format(new Date(order.createdAt))} WIB</time></div><h3>{order.service}</h3><p>{order.game} · {order.tier}</p><div className="public-order-progress" aria-label={order.statusLabel}>{order.status==="cancelled"?<span className="cancelled">{order.statusLabel}</span>:stages.map((step,i)=><i key={step} className={i<=stage?"is-done":""}/>)}</div></div>
        <span className={"public-order-status status-"+order.status}>{order.statusLabel}</span>
      </article>;
    })}</div>}
    <div className="public-feed-foot"><span><Activity size={14}/> Status mengikuti pembaruan admin</span>{updatedAt?<span><Clock3 size={14}/> Diperbarui {dateFormat.format(new Date(updatedAt))} WIB</span>:null}</div>
  </section>;
}
