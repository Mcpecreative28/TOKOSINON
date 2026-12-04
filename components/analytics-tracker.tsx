"use client";
import {useEffect} from "react";
import {usePathname} from "next/navigation";

export function AnalyticsTracker() {
  const pathname=usePathname();
  useEffect(()=>{
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) return;
    void fetch("/api/analytics/visit",{
      method:"POST",
      headers:{"content-type":"application/json"},
      body:JSON.stringify({path:pathname,referrer:document.referrer}),
      keepalive:true
    }).catch(error=>console.warn("Visitor analytics request failed",error));
  },[pathname]);
  return null;
}
