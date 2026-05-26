"use client";

import { useState } from "react";
import { createArp } from "@/app/actions/arpActions";

export default function NovaArpForm() {
  const [renovacao, setRenovacao] = useState<string>("nao");
  const [novoProcesso, setNovoProcesso] = useState<string>("sim");
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <form
      className="p-8"
      action={async (formData) => {
        setIsSubmitting(true);
        // Translate "sim"/"nao" back to "true"/"false" for the server action
        formData.set("renovacao", renovacao === "sim" ? "true" : "false");
        formData.set("novoProcesso", novoProcesso === "sim" ? "true" : "false");
        await createArp(formData);
        setIsSubmitting(false);
      }}
    >
      {/* Section 1: Identificação */}
      <div className="border-b border-outline-variant pb-8 mb-8 last:border-0 last:pb-0 last:mb-0">
        <div className="flex items-center gap-2 mb-6">
          <span className="material-symbols-outlined text-primary text-[24px]">description</span>
          <h3 className="font-title-lg text-title-lg text-on-surface">1. Identificação Básica</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1">
            <label className="font-label-md text-label-md text-on-surface" htmlFor="numero">Número da ARP <span className="text-error">*</span></label>
            <input type="text" id="numero" name="numero" className="w-full px-4 py-3 rounded-lg border border-outline bg-surface-container-highest text-on-surface font-body-lg text-body-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="Ex: 045/2024" required />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-label-md text-label-md text-on-surface" htmlFor="ano">Ano <span className="text-error">*</span></label>
            <input type="number" id="ano" name="ano" className="w-full px-4 py-3 rounded-lg border border-outline bg-surface-container-highest text-on-surface font-body-lg text-body-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="2024" min="2000" max="2100" required />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-1">
          <label className="font-label-md text-label-md text-on-surface" htmlFor="objeto">Objeto da ARP <span className="text-error">*</span></label>
          <textarea id="objeto" name="objeto" rows={3} className="w-full px-4 py-3 rounded-lg border border-outline bg-surface-container-highest text-on-surface font-body-lg text-body-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none" placeholder="Descreva o objeto de forma resumida..." required></textarea>
        </div>

        <div className="mt-6 flex flex-col gap-1">
          <label className="font-label-md text-label-md text-on-surface" htmlFor="fornecedor">Empresa Fornecedora <span className="text-error">*</span></label>
          <input type="text" id="fornecedor" name="fornecedor" className="w-full px-4 py-3 rounded-lg border border-outline bg-surface-container-highest text-on-surface font-body-lg text-body-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="Razão social da empresa" required />
        </div>
      </div>

      {/* Section 2: Vigência */}
      <div className="border-b border-outline-variant pb-8 mb-8 last:border-0 last:pb-0 last:mb-0">
        <div className="flex items-center gap-2 mb-6">
          <span className="material-symbols-outlined text-primary text-[24px]">calendar_month</span>
          <h3 className="font-title-lg text-title-lg text-on-surface">2. Período de Vigência</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1">
            <label className="font-label-md text-label-md text-on-surface" htmlFor="inicioVigencia">Data de Início <span className="text-error">*</span></label>
            <input type="date" id="inicioVigencia" name="inicioVigencia" className="w-full px-4 py-3 rounded-lg border border-outline bg-surface-container-highest text-on-surface font-body-lg text-body-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" required />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-label-md text-label-md text-on-surface" htmlFor="finalVigencia">Data de Fim <span className="text-error">*</span></label>
            <input type="date" id="finalVigencia" name="finalVigencia" className="w-full px-4 py-3 rounded-lg border border-outline bg-surface-container-highest text-on-surface font-body-lg text-body-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" required />
          </div>
        </div>
      </div>

      {/* Section 3: Situação Atual */}
      <div className="border-b border-outline-variant pb-8 mb-8 last:border-0 last:pb-0 last:mb-0">
        <div className="flex items-center gap-2 mb-6">
          <span className="material-symbols-outlined text-primary text-[24px]">rule</span>
          <h3 className="font-title-lg text-title-lg text-on-surface">3. Acompanhamento de Prazo</h3>
        </div>

        <div className="mb-6">
          <label className="font-label-md text-label-md text-on-surface block mb-3">Esta ARP é uma renovação?</label>
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="relative w-5 h-5 flex items-center justify-center">
                <input type="radio" name="renovacao_radio" value="sim" className="peer appearance-none w-5 h-5 border-2 border-outline rounded-full checked:border-primary transition-colors cursor-pointer" checked={renovacao === "sim"} onChange={() => setRenovacao("sim")} />
                <div className="absolute w-2.5 h-2.5 rounded-full bg-primary scale-0 peer-checked:scale-100 transition-transform"></div>
              </div>
              <span className="font-body-lg text-body-lg text-on-surface group-hover:text-primary transition-colors">Sim</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="relative w-5 h-5 flex items-center justify-center">
                <input type="radio" name="renovacao_radio" value="nao" className="peer appearance-none w-5 h-5 border-2 border-outline rounded-full checked:border-primary transition-colors cursor-pointer" checked={renovacao === "nao"} onChange={() => setRenovacao("nao")} />
                <div className="absolute w-2.5 h-2.5 rounded-full bg-primary scale-0 peer-checked:scale-100 transition-transform"></div>
              </div>
              <span className="font-body-lg text-body-lg text-on-surface group-hover:text-primary transition-colors">Não</span>
            </label>
          </div>
        </div>

        {renovacao === "sim" && (
          <div className="mt-4 p-5 rounded-lg bg-surface-container-highest border-l-4 border-primary transition-all duration-300">
            <label className="font-label-md text-label-md text-on-surface block mb-2" htmlFor="situacaoRenovacao">Justificativa da Renovação <span className="text-error">*</span></label>
            <textarea id="situacaoRenovacao" name="situacaoRenovacao" rows={2} className="w-full px-4 py-3 rounded-lg border border-outline bg-white text-on-surface font-body-lg text-body-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none" placeholder="Detalhes sobre a renovação (ex: vantajosidade confirmada, saldo remanescente...)" required></textarea>
          </div>
        )}

        {renovacao === "nao" && (
          <div className="mt-4 transition-all duration-300">
            <label className="font-label-md text-label-md text-on-surface block mb-3">Já foi aberto novo processo para futura substituição?</label>
            <div className="flex items-center gap-6 mb-4">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative w-5 h-5 flex items-center justify-center">
                  <input type="radio" name="novoProcesso_radio" value="sim" className="peer appearance-none w-5 h-5 border-2 border-outline rounded-full checked:border-primary transition-colors cursor-pointer" checked={novoProcesso === "sim"} onChange={() => setNovoProcesso("sim")} />
                  <div className="absolute w-2.5 h-2.5 rounded-full bg-primary scale-0 peer-checked:scale-100 transition-transform"></div>
                </div>
                <span className="font-body-lg text-body-lg text-on-surface group-hover:text-primary transition-colors">Sim</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="relative w-5 h-5 flex items-center justify-center">
                  <input type="radio" name="novoProcesso_radio" value="nao" className="peer appearance-none w-5 h-5 border-2 border-outline rounded-full checked:border-primary transition-colors cursor-pointer" checked={novoProcesso === "nao"} onChange={() => setNovoProcesso("nao")} />
                  <div className="absolute w-2.5 h-2.5 rounded-full bg-primary scale-0 peer-checked:scale-100 transition-transform"></div>
                </div>
                <span className="font-body-lg text-body-lg text-on-surface group-hover:text-primary transition-colors">Não</span>
              </label>
            </div>

            {novoProcesso === "sim" && (
              <div className="p-5 rounded-lg bg-surface-container-highest border-l-4 border-primary transition-all duration-300">
                <label className="font-label-md text-label-md text-on-surface block mb-2" htmlFor="numeroPA">Número do PA (Processo Administrativo) <span className="text-error">*</span></label>
                <input type="text" id="numeroPA" name="numeroPA" className="w-full px-4 py-3 rounded-lg border border-outline bg-white text-on-surface font-body-lg text-body-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="Ex: PA 12345/2024" required />
              </div>
            )}

            {novoProcesso === "nao" && (
              <div className="p-5 rounded-lg bg-surface-container-highest border-l-4 border-error transition-all duration-300">
                <label className="font-label-md text-label-md text-on-surface block mb-2" htmlFor="justificativaProcesso">Justificativa para não abertura <span className="text-error">*</span></label>
                <textarea id="justificativaProcesso" name="justificativaProcesso" rows={2} className="w-full px-4 py-3 rounded-lg border border-outline bg-white text-on-surface font-body-lg text-body-lg focus:outline-none focus:border-error focus:ring-1 focus:ring-error transition-all resize-none" placeholder="Por que um novo processo ainda não foi iniciado?" required></textarea>
                <p className="font-body-sm text-body-sm text-error mt-2 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px]">warning</span>
                  Atenção: Atrasar a abertura pode comprometer o abastecimento.
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Form Actions */}
      <div className="pt-6 flex flex-col sm:flex-row items-center justify-end gap-4">
        <button type="button" className="w-full sm:w-auto px-6 py-3 rounded-lg border border-outline text-on-surface font-label-lg text-label-lg hover:bg-surface-container-highest transition-colors">
          Cancelar
        </button>
        <button type="submit" disabled={isSubmitting} className="w-full sm:w-auto px-6 py-3 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed">
          <span className="material-symbols-outlined text-[20px]">save</span>
          {isSubmitting ? "Salvando..." : "Registrar ARP"}
        </button>
      </div>
    </form>
  );
}
