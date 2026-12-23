import React from "react";
import { AdminSubNav } from "@/components/admin/AdminSubNav";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#07080B] text-slate-100">
      <AdminSubNav />
      {children}
    </div>
  );
}
