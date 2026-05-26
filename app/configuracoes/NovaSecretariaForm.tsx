"use client";

import { useState } from "react";
import { addSecretaria } from "@/app/actions/secretariaActions";

export default function NovaSecretariaForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <form 
      className="flex flex-col sm:flex-row gap-4 items-end w-full"
      action={async (formData) => {
        setIsSubmitting(true);
        await addSecretaria(formData);
        // Reset form inputs after submitting
        const formEl = document.getElementById("novaSecretariaForm") as HTMLFormElement;
        if (formEl) formEl.reset();
        setIsSubmitting(false);
      }}
      id="novaSecretariaForm"
    >
      <div className="flex flex-col gap-1.5 flex-1 w-full">
        <label className="font-label-sm text-label-sm text-outline">Nome da Secretaria</label>
        <input 
          type="text" 
          name="nome" 
          required 
          placeholder="Ex: Secretaria de Saúde" 
          className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-body-sm focus:ring-2 focus:ring-primary-container transition-all focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-1.5 flex-1 w-full">
        <label className="font-label-sm text-label-sm text-outline">E-mail de Contato</label>
        <input 
          type="email" 
          name="email" 
          required 
          placeholder="Ex: saude@municipio.gov.br" 
          className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-body-sm focus:ring-2 focus:ring-primary-container transition-all focus:outline-none"
        />
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full sm:w-auto px-6 py-2.5 bg-primary-container text-on-primary rounded-lg font-label-md text-label-md shadow-md hover:bg-primary transition-all active:scale-95 disabled:opacity-75 disabled:cursor-not-allowed flex items-center justify-center gap-1"
      >
        <span className="material-symbols-outlined text-[18px]">add</span>
        {isSubmitting ? "Adicionando..." : "Adicionar Contato"}
      </button>
    </form>
  );
}
