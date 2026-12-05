import {z} from "zod";
export const runtime="nodejs";
const allowedTypes=new Set(["image/jpeg","image/png","image/webp","image/gif"]);
export async function POST(request:Request){
 const host=request.headers.get("x-forwarded-host")??request.headers.get("host");
 const origin=request.headers.get("origin");
 if(!host||!origin)return Response.json({error:"Permintaan tidak valid."},{status:403});
 try{if(new URL(origin).host!==host)return Response.json({error:"Permintaan tidak valid."},{status:403});}
 catch{return Response.json({error:"Permintaan tidak valid."},{status:403});}
 const key=process.env.IMGBB_API_KEY;
 if(!key)return Response.json({error:"Unggah foto belum tersedia."},{status:503});
 const form=await request.formData().catch(()=>null);
 const image=form?.get("image");
 if(!(image instanceof File))return Response.json({error:"Pilih foto terlebih dahulu."},{status:400});
 if(!allowedTypes.has(image.type))return Response.json({error:"Gunakan foto JPG, PNG, WEBP, atau GIF."},{status:415});
 if(image.size===0||image.size>5*1024*1024)return Response.json({error:"Ukuran foto maksimal 5 MB."},{status:413});
 try{
  const body=new FormData();
  body.set("image",image,image.name.slice(0,120)||"testimonial-image");
  const response=await fetch("https://api.imgbb.com/1/upload?key="+encodeURIComponent(key),{method:"POST",body,signal:AbortSignal.timeout(20000),cache:"no-store"});
  const result=await response.json().catch(()=>null);
  if(!response.ok||!result?.success||!z.string().url().safeParse(result?.data?.url).success){
   console.error("ImgBB upload rejected",{status:response.status});
   return Response.json({error:"Foto belum berhasil diunggah. Coba foto lain."},{status:502});
  }
  return Response.json({success:true,url:result.data.url,thumbnailUrl:result.data.thumb?.url??result.data.url},{status:201});
 }catch(error){
  console.error("ImgBB upload failed",error instanceof Error?error.name:"unknown");
  return Response.json({error:"Koneksi unggah foto bermasalah. Coba lagi."},{status:502});
 }
}
