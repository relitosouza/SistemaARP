"use client";

import React from "react";

export default function Header() {
  return (
    <header className="flex justify-between items-center w-full px-gutter-desktop h-16 sticky top-0 z-40 bg-surface-container-lowest border-b border-outline-variant">
      <div className="flex items-center gap-4">
        <button className="md:hidden text-primary">
          <span className="material-symbols-outlined">menu</span>
        </button>
        <div className="relative group hidden sm:block">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline">search</span>
          <input
            className="pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-full w-64 focus:ring-2 focus:ring-primary text-body-sm transition-all group-hover:bg-surface-container"
            placeholder="Buscar atas ou processos..."
            type="text"
          />
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <button className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors relative">
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full"></span>
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container transition-colors">
            <span className="material-symbols-outlined">settings</span>
          </button>
        </div>
        <div className="flex items-center gap-3 pl-6 border-l border-outline-variant">
          <div className="text-right hidden sm:block">
            <p className="font-label-md text-label-md text-on-surface">Admin Geral</p>
            <p className="font-body-sm text-body-sm text-outline">Controladoria</p>
          </div>
          <img
            alt="Foto de perfil do administrador"
            className="w-10 h-10 rounded-full object-cover border-2 border-surface-container-highest"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuD1yc1dI0xECe5bHFQlhhjQvXoiTKjjlI8ZlsyQpzJE0UkjXd4nkMPj0lWFzz-uJDlMszpGB_QO7oijuQ9ToMg1Qcmqma4svQVMvex5KS3CVRH0cO9v-FH1f71hwfta-X5AGk7l1bRczgYOyheNvtwOFHBfs7A9ai3_i40DAzkqmF-fmr6rDF_4SBmCVaodOVt1wU8ss9I9ErlPVmoKx8OXilSksEO1l-UV6I9tyL3zQa7cUY0U2z8Fj4YDIzkHOPDOsxRKraS9DtU"
          />
        </div>
      </div>
    </header>
  );
}
