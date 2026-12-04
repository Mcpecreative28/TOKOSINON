import {getDbPool} from "@/lib/db";

export type SiteSettings={
  whatsappNumber:string;
  contactEmail:string;
  instagramUrl:string;
  tiktokUrl:string;
  youtubeUrl:string;
};

const defaults:SiteSettings={
  whatsappNumber:"6288291390369",
  contactEmail:"tokosinons@gmail.com",
  instagramUrl:"https://www.instagram.com/tokosinon.id",
  tiktokUrl:"https://www.tiktok.com/@kaww_shino",
  youtubeUrl:"https://www.youtube.com/@tokosinon"
};

const settingKeys:Record<string,keyof SiteSettings>={
  whatsapp_number:"whatsappNumber",
  contact_email:"contactEmail",
  instagram_url:"instagramUrl",
  tiktok_url:"tiktokUrl",
  youtube_url:"youtubeUrl"
};

export async function getSiteSettings():Promise<SiteSettings>{
  const pool=getDbPool();
  if(!pool) return defaults;
  const result=await pool.query<{key:string;value:unknown}>("SELECT key,value FROM site_settings WHERE key=ANY($1::text[])",[Object.keys(settingKeys)]);
  const settings={...defaults};
  for(const row of result.rows){
    const key=settingKeys[row.key];
    if(!key) continue;
    const value=typeof row.value==="string"?row.value:String(row.value??"");
    if(value) settings[key]=value;
  }
  return settings;
}
