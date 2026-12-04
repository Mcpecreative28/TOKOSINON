import type {MetadataRoute} from "next";
const base=(process.env.NEXT_PUBLIC_SITE_URL||"https://tokosinon.vercel.app").replace(/\/$/,"");
export default function sitemap():MetadataRoute.Sitemap{return ["","/blood-strike","/echocalypse","/testimoni","/faq","/kontak"].map(path=>({url:base+path,lastModified:new Date(),changeFrequency:path===""?"weekly":"monthly",priority:path===""?1:.7}));}