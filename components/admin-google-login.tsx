"use client";
import {signIn} from "next-auth/react";
import {Chrome} from "lucide-react";

export function AdminGoogleLogin({configured}:{configured:boolean}) {
  return <button className="primary-button admin-google-button" type="button" disabled={!configured} onClick={()=>signIn("google",{callbackUrl:"/admin"})}>
    <Chrome size={18}/>{configured?"MASUK DENGAN GOOGLE":"GOOGLE OAUTH BELUM DIATUR"}
  </button>;
}
