import Link from "next/link";
import NovaArpForm from "./NovaArpForm";

export default function NovaArpPage() {
  return (
    <div className="p-margin-desktop max-w-[1000px] mx-auto w-full">
      <div className="mb-8">
        <Link href="/atas" className="flex items-center gap-2 text-on-surface-variant mb-2 hover:text-primary transition-colors w-fit">
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span className="font-label-md text-label-md">Voltar para listagem</span>
        </Link>
        <h2 className="font-headline-lg text-headline-lg text-primary">Cadastro de Nova ARP</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">Preencha os dados abaixo para registrar uma nova Ata de Registro de Preços no sistema.</p>
      </div>

      <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
        <NovaArpForm />
      </div>

      <div className="mt-8 flex flex-col md:flex-row items-center justify-between opacity-60">
        <p className="font-body-sm text-body-sm text-on-surface-variant">© 2024 Monitor ARP - Sistema de Gestão e Transparência</p>
        <div className="flex gap-4">
          <span className="font-label-sm text-label-sm">Versão 2.4.0</span>
          <span className="font-label-sm text-label-sm">Protocolo SSL Ativo</span>
        </div>
      </div>
    </div>
  );
}
