"use client";

import { useState } from "react";
import Link from "next/link";
import NovaArpForm from "./NovaArpForm";
import ImportArpForm from "./ImportArpForm";

export default function NovaArpPage() {
  const [activeTab, setActiveTab] = useState<"manual" | "import">("manual");

  return (
    <div className="px-8 max-w-[1000px] mx-auto w-full animate-fade-in">
      <div className="mb-8">
        <Link href="/atas" className="flex items-center gap-2 text-[#001736] mb-2 hover:opacity-85 transition-opacity w-fit">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span className="font-label-md text-label-md font-semibold">Voltar para listagem</span>
        </Link>
        <h2 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight">Cadastro de Nova ARP</h2>
        <p className="font-body-md text-body-md text-outline">Selecione o método de registro e informe os dados da Ata de Registro de Preços.</p>
      </div>

      {/* Tab Select Buttons */}
      <div className="flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setActiveTab("manual")}
          className={`px-5 py-2.5 rounded-[2px] font-label-md text-label-md border transition-all ${
            activeTab === "manual"
              ? "bg-[#001736] text-white border-[#001736] font-bold shadow-sm"
              : "bg-white text-outline border-outline-variant/40 hover:bg-slate-50 font-medium"
          }`}
        >
          Cadastro Manual
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("import")}
          className={`px-5 py-2.5 rounded-[2px] font-label-md text-label-md border transition-all ${
            activeTab === "import"
              ? "bg-[#001736] text-white border-[#001736] font-bold shadow-sm"
              : "bg-white text-outline border-outline-variant/40 hover:bg-slate-50 font-medium"
          }`}
        >
          Importar Planilha
        </button>
      </div>

      <div className="bg-white rounded-[2px] border border-outline-variant/40 shadow-sm overflow-hidden animate-fade-in-up anim-delay-100">
        {activeTab === "manual" ? <NovaArpForm /> : <ImportArpForm />}
      </div>

      <div className="mt-8 flex flex-col md:flex-row items-center justify-between opacity-60">
        <p className="font-body-sm text-body-sm text-on-surface-variant">© 2026 Monitor ARP - Sistema de Gestão e Transparência</p>
        <div className="flex gap-4">
          <span className="font-label-sm text-label-sm">Versão 2.4.0</span>
          <span className="font-label-sm text-label-sm">Protocolo SSL Ativo</span>
        </div>
      </div>
    </div>
  );
}
