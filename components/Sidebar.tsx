"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", path: "/", icon: "dashboard" },
    { label: "Atas de Registro", path: "/atas", icon: "description" },
    { label: "Configurações", path: "/configuracoes", icon: "settings_suggest" },
  ];

  return (
    <aside className="hidden md:flex flex-col h-screen w-64 bg-primary sticky top-0 z-50 py-6 px-4 gap-4">
      <div className="flex flex-col gap-1 mb-6">
        <div className="w-12 h-12 bg-on-primary-fixed-variant rounded-xl flex items-center justify-center mb-2">
          <span className="material-symbols-outlined text-on-primary text-3xl">account_balance</span>
        </div>
        <h1 className="font-headline-sm text-headline-sm font-semibold text-on-primary">Gestão ARP</h1>
        <p className="font-body-sm text-body-sm text-surface-variant/80">Prefeitura Municipal</p>
      </div>

      <Link href="/atas/nova" className="bg-tertiary-fixed text-on-tertiary-fixed font-label-md text-label-md py-3 px-4 rounded-xl flex items-center justify-center gap-2 mb-4 hover:scale-[1.02] transition-transform active:scale-95 duration-150">
        <span className="material-symbols-outlined">add_circle</span>
        Nova Ata
      </Link>

      <nav className="flex flex-col gap-1 flex-grow">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`${
                isActive
                  ? "bg-on-primary-fixed-variant text-on-primary font-bold"
                  : "text-surface-variant hover:text-on-primary hover:bg-primary-fixed-dim/20"
              } flex items-center gap-3 px-4 py-3 rounded-lg transition-all`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              <span className="font-label-md text-label-md">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-col gap-1 pt-4 border-t border-on-primary-fixed-variant/30">
        <Link
          href="/configuracoes"
          className="text-surface-variant hover:text-on-primary hover:bg-primary-fixed-dim/20 flex items-center gap-3 px-4 py-3 rounded-lg transition-all"
        >
          <span className="material-symbols-outlined">help_outline</span>
          <span className="font-label-md text-label-md">Central de Ajuda</span>
        </Link>
      </div>
    </aside>
  );
}
