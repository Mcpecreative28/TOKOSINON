import {auth} from "@/auth";
import {redirect} from "next/navigation";

export default async function AdminLayout({children}:{children:React.ReactNode}) {
  const session=await auth();
  if (!session?.user) redirect("/admin/login");
  if (!["admin","editor"].includes(session.user.role)) redirect("/");
  return <div className="admin-shell">{children}</div>;
}
