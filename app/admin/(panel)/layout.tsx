import {auth} from "@/auth";
import {redirect} from "next/navigation";
import {AdminNavigation} from "@/components/admin-navigation";

export default async function AdminLayout({children}:{children:React.ReactNode}){
 const session=await auth();
 if(!session?.user) redirect("/admin/login");
 if(!["admin","editor"].includes(session.user.role)) redirect("/");
 return <div className="admin-shell"><AdminNavigation role={session.user.role as "admin"|"editor"}/>{children}</div>;
}
