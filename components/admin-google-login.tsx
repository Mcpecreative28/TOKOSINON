"use client";
import {signIn} from "next-auth/react";
import {Chrome} from "lucide-react";

export function AdminGoogleLogin({configured}:{configured:boolean}) {
  return <div className="admin-google-login">
    <button className="primary-button admin-google-button" type="button" disabled={!configured} onClick={()=>signIn("google",{callbackUrl:"/admin"})}>
      <Chrome size={18}/>{configured?"MASUK DENGAN GOOGLE":"GOOGLE OAUTH BELUM AKTIF"}
    </button>
    {!configured?<p className="admin-oauth-note">Tambahkan AUTH_GOOGLE_ID dan AUTH_GOOGLE_SECRET di Vercel. Redirect URI Google: <code>https://tokosinon.vercel.app/api/auth/callback/google</code></p>:null}
  </div>;
}
