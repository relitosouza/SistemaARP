"use client";

import React from "react";

export default function Header() {
  return (
    <header className="flex justify-between items-center w-full px-8 h-16 sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-outline-variant/50">
      <div className="flex items-center gap-4">
        <button className="md:hidden text-primary hover:opacity-75">
          <span className="material-symbols-outlined">menu</span>
        </button>
        <div className="relative group hidden sm:block">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline text-[18px]">search</span>
          <input
            className="pl-9 pr-4 py-1.5 bg-surface-container-low border border-outline-variant/30 rounded-[2px] w-64 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary text-body-sm transition-all outline-none"
            placeholder="Buscar atas ou processos..."
            type="text"
          />
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <button className="w-9 h-9 flex items-center justify-center rounded-[2px] text-on-surface-variant hover:bg-surface-container transition-colors relative">
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-error rounded-full"></span>
          </button>
          <button className="w-9 h-9 flex items-center justify-center rounded-[2px] text-on-surface-variant hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined text-[20px]">settings</span>
          </button>
        </div>
        <div className="flex items-center gap-3 pl-6 border-l border-outline-variant/50">
          <div className="text-right hidden sm:block">
            <p className="font-label-md text-label-md text-on-surface leading-none mb-1">Admin Geral</p>
            <p className="font-body-sm text-[11px] text-outline leading-none">Controladoria</p>
          </div>
          <img
            alt="Foto de perfil do administrador"
            className="w-9 h-9 rounded-[2px] object-cover border border-outline-variant/40"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1yc1dI0xECe5bHFQlhhjQvXoiTKjjlI8ZlsyQpzJE0UkjXd4nkMPj0lWFzz-uJDlMszpGB_QO7oijuQ9ToMg1Qcmqma4svQVMvex5KS3CVRH0cO9v-FH1f71hwfta-X5AGk7l1bRczgYOyheNvtwOFHBfs7A9ai3_i40DAzkqmF-fmr6rDF_4SBmCVaodOVt1wU8ss9I9ErlPVmoKx8OXilSksEO1l-UV6I9tyL3zQa7cUY0U2z8Fj4YDIzkHOPDOsxRKraS9DtU"
          />
        </div>
      </div>
    </header>
  );
}
