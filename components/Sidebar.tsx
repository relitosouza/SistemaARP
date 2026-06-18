"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");

  const navItems = [
    { label: "Dashboard", path: "/", icon: "dashboard" },
    { label: "Atas de Registro", path: "/atas", icon: "description" },
    { label: "Linha do Tempo", path: "/atas?status=Alerta Vencimento", icon: "timeline" },
    { label: "Configurações", path: "/configuracoes", icon: "settings_suggest" },
  ];

  return (
    <aside className="hidden md:flex flex-col h-screen w-64 bg-[#080c14] border-r border-white/10 sticky top-0 z-50 py-6 px-4 gap-4">
      <div className="flex flex-col gap-1 mb-6">
        <div className="w-12 h-12 bg-white/5 border border-white/15 rounded-[2px] flex items-center justify-center mb-2">
          <span className="material-symbols-outlined text-white text-3xl">account_balance</span>
        </div>
        <h1 className="font-headline-sm text-headline-sm font-bold text-white tracking-tight">Gestão ARP</h1>
        <p className="font-body-sm text-body-sm text-white/50">Prefeitura Municipal</p>
      </div>

      <Link href="/atas/nova" className="bg-[#ffb95f] text-[#2a1700] border border-[#ffb95f]/30 font-label-md text-label-md py-3 px-4 rounded-[2px] flex items-center justify-center gap-2 mb-4 transition-all hover:bg-[#ffb95f]/95 hover:shadow-[0_0_15px_rgba(255,185,95,0.15)] active:scale-[0.98] duration-150">
        <span className="material-symbols-outlined text-[20px]">add_circle</span>
        Nova Ata
      </Link>

      <nav className="flex flex-col gap-1 flex-grow">
        {navItems.map((item) => {
          let isActive = false;
          if (item.path.includes("?")) {
            const [basePath, queryStr] = item.path.split("?");
            const queryParams = new URLSearchParams(queryStr);
            const statusVal = queryParams.get("status");
            isActive = pathname === basePath && statusParam === statusVal;
          } else {
            isActive = pathname === item.path && !statusParam;
          }

          return (
            <Link
              key={item.path}
              href={item.path}
              className={`${
                isActive
                  ? "bg-white/5 text-white border-l-2 border-[#ffb95f] pl-3.5 font-bold"
                  : "text-white/60 hover:text-white hover:bg-white/5 border-l-2 border-transparent pl-3.5"
              } flex items-center gap-3 py-3 pr-4 rounded-[2px] transition-all duration-200`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span className="font-label-md text-label-md">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-col gap-1 pt-4 border-t border-white/10">
        <Link
          href="/configuracoes"
          className="text-white/60 hover:text-white hover:bg-white/5 border-l-2 border-transparent pl-3.5 flex items-center gap-3 py-3 pr-4 rounded-[2px] transition-all duration-200"
        >
          <span className="material-symbols-outlined text-[20px]">help_outline</span>
          <span className="font-label-md text-label-md">Central de Ajuda</span>
        </Link>
      </div>
    </aside>
  );
}
