import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import {DrizzleAdapter} from "@auth/drizzle-adapter";
import {drizzle} from "drizzle-orm/node-postgres";
import {eq} from "drizzle-orm";
import {getDbPool} from "@/lib/db";
import {accounts,sessions,users,verificationTokens} from "@/lib/auth-schema";

const pool=getDbPool();
const db=pool?drizzle(pool,{schema:{users,accounts,sessions,verificationTokens}}):null;
const googleReady=Boolean(process.env.AUTH_GOOGLE_ID&&process.env.AUTH_GOOGLE_SECRET);
const providers=googleReady?[Google({clientId:process.env.AUTH_GOOGLE_ID!,clientSecret:process.env.AUTH_GOOGLE_SECRET!})]:[];
const emails=(value:string|undefined)=>new Set((value??"").split(",").map(x=>x.trim().toLowerCase()).filter(Boolean));
const admins=new Set([...emails(process.env.ADMIN_EMAILS),"tokosinons@gmail.com","ryoga9753@gmail.com"]);
const editors=emails(process.env.EDITOR_EMAILS);

export const {handlers,auth,signIn,signOut}=NextAuth({
  ...(db?{adapter:DrizzleAdapter(db,{usersTable:users,accountsTable:accounts,sessionsTable:sessions,verificationTokensTable:verificationTokens})}:{}),
  providers,
  secret:process.env.AUTH_SECRET,
  trustHost:true,
  session:{strategy:"database"},
  pages:{signIn:"/ruang-senja-7k4m/login"},
  callbacks:{
    async signIn({user}) {
      const email=user.email?.trim().toLowerCase();
      if (!email||!pool||(!admins.has(email)&&!editors.has(email))) return false;
      await pool.query("UPDATE users SET role=$1,updated_at=now() WHERE lower(email)=lower($2)",[admins.has(email)?"admin":"editor",email]);
      return true;
    },
    async session({session,user}) {
      if (session.user) {
        const result=await pool?.query("SELECT role FROM users WHERE id=$1",[user.id]);
        session.user.id=user.id;
        session.user.role=result?.rows[0]?.role==="admin"?"admin":"editor";
      }
      return session;
    }
  }
});

export const isGoogleConfigured=googleReady;
