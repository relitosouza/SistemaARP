import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ArpDetailPage({ params }: PageProps) {
  const { id } = await params;

  const ata = await prisma.arp.findUnique({
    where: { id },
  });

  if (!ata) {
    notFound();
  }

  const hoje = new Date();
  const dataInicio = new Date(ata.inicioVigencia);
  const dataFinal = new Date(ata.finalVigencia);
  const diasParaVencer = Math.ceil((dataFinal.getTime() - hoje.getTime()) / (1000 * 3600 * 24));

  let status: "Vigente" | "Alerta Vencimento" | "Encerrada" = "Vigente";
  let statusColor = "bg-blue-50 text-blue-700 border-blue-100";
  let statusDotColor = "bg-blue-500";
  let statusText = "Vigente";

  if (diasParaVencer < 0) {
    status = "Encerrada";
    statusColor = "bg-slate-100 text-slate-600 border-slate-200";
    statusDotColor = "bg-slate-400";
    statusText = "Encerrada";
  } else if (diasParaVencer <= 90) {
    status = "Alerta Vencimento";
    statusColor = "bg-amber-50 text-[#b46d00] border-amber-100";
    statusDotColor = "bg-amber-500";
    statusText = "Alerta de Vencimento";
  }

  // Calculate elapsed percentage of vigência
  const totalDuration = dataFinal.getTime() - dataInicio.getTime();
  const elapsed = hoje.getTime() - dataInicio.getTime();
  let elapsedPercent = 0;
  if (totalDuration > 0) {
    elapsedPercent = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
  }

  const formatarData = (d: Date | null) => {
    if (!d) return "Não informado";
    return new Date(d).toLocaleDateString("pt-BR", { timeZone: "UTC" });
  };

  // Mock value estimations like in AtasClient
  const valorTotal = 125430;

  return (
    <div className="flex flex-col gap-8 w-full animate-fade-in">
      {/* Header Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-outline-variant/30 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold">
              Ata {ata.numero}/{ata.ano}
            </h2>
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-[2px] text-[11px] font-bold uppercase tracking-wider border ${statusColor}`}>
              <span className={`w-2 h-2 rounded-full ${statusDotColor} ${status === "Vigente" || status === "Alerta Vencimento" ? "animate-pulse" : ""}`}></span>
              {statusText}
            </span>
          </div>
          <p className="font-body-md text-body-md text-outline">
            Fornecedor: <span className="font-semibold text-on-surface">{ata.fornecedor}</span>
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Link
            href="/atas"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-outline text-on-surface rounded-[2px] font-label-md text-label-md hover:bg-slate-50 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            Voltar
          </Link>
          <Link
            href={`/atas/${ata.id}/editar`}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#001736] text-white rounded-[2px] font-label-md text-label-md hover:bg-[#001736]/90 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Editar Ata
          </Link>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2px] border border-outline-variant/40 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-[2px] bg-slate-50 border border-slate-200/50 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[24px]">hourglass_empty</span>
          </div>
          <div>
            <p className="text-outline font-label-sm text-[11px] font-bold uppercase tracking-wider">Prazo Restante</p>
            <p className="font-headline-md text-headline-md font-bold mt-1">
              {diasParaVencer < 0 ? (
                <span className="text-slate-500">Expirado</span>
              ) : (
                <span className={diasParaVencer <= 30 ? "text-error" : diasParaVencer <= 90 ? "text-amber-600" : "text-primary"}>
                  {diasParaVencer} {diasParaVencer === 1 ? "dia" : "dias"}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2px] border border-outline-variant/40 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-[2px] bg-slate-50 border border-slate-200/50 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[24px]">payments</span>
          </div>
          <div>
            <p className="text-outline font-label-sm text-[11px] font-bold uppercase tracking-wider">Valor Estimado</p>
            <p className="font-headline-md text-headline-md font-bold mt-1 text-primary">
              {valorTotal.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2px] border border-outline-variant/40 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-[2px] bg-slate-50 border border-slate-200/50 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[24px]">description</span>
          </div>
          <div>
            <p className="text-outline font-label-sm text-[11px] font-bold uppercase tracking-wider">Lançamentos</p>
            <p className="font-headline-md text-headline-md font-bold mt-1 text-primary">R$ 0,00</p>
          </div>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: General & Procurement details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[2px] border border-outline-variant/40 shadow-sm p-8 space-y-6">
            <h3 className="font-headline-sm text-headline-sm text-primary font-bold border-b border-outline-variant/20 pb-3">
              Informações da Ata
            </h3>

            <div className="space-y-4">
              <div>
                <span className="block font-label-sm text-[10px] font-bold uppercase tracking-wider text-outline mb-1">Objeto da Licitação</span>
                <div className="p-4 bg-slate-50 rounded-[2px] border border-outline-variant/30 font-body-sm text-body-sm text-on-surface whitespace-pre-wrap leading-relaxed relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-grid-pattern opacity-5 -mr-4 -mt-4"></div>
                  {ata.objeto}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <span className="block font-label-sm text-[10px] font-bold uppercase tracking-wider text-outline mb-1">Fornecedor Detentor</span>
                  <p className="font-body-md text-body-md text-on-surface font-semibold">{ata.fornecedor}</p>
                  <p className="text-[11px] text-outline mt-0.5">CNPJ: Ativo</p>
                </div>

                <div>
                  <span className="block font-label-sm text-[10px] font-bold uppercase tracking-wider text-outline mb-1">Modalidade</span>
                  <p className="font-body-md text-body-md text-on-surface font-medium">
                    {ata.modalidade || "PREGÃO ELETRÔNICO"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
                <div>
                  <span className="block font-label-sm text-[10px] font-bold uppercase tracking-wider text-outline mb-1">Licitação de Origem</span>
                  <p className="font-body-md text-body-md text-on-surface font-medium">
                    {ata.numeroLicitacao && ata.anoLicitacao ? (
                      `Licitação nº ${ata.numeroLicitacao}/${ata.anoLicitacao}`
                    ) : (
                      "Não informada"
                    )}
                  </p>
                </div>

                <div>
                  <span className="block font-label-sm text-[10px] font-bold uppercase tracking-wider text-outline mb-1">Tipo de Processo</span>
                  <p className="font-body-md text-body-md text-on-surface font-semibold">
                    {ata.novoProcesso ? "Novo Processo Administrativo" : "Acompanhamento de Processo Existente"}
                  </p>
                  {ata.novoProcesso && ata.numeroPA && (
                    <p className="text-[11px] text-primary font-bold mt-0.5">PA nº {ata.numeroPA}</p>
                  )}
                  {!ata.novoProcesso && ata.justificativaProcesso && (
                    <p className="text-[11px] text-outline mt-0.5 italic">Justificativa: {ata.justificativaProcesso}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Timeline, attachment and alerts log */}
        <div className="space-y-6">
          
          {/* Timeline & Progress */}
          <div className="bg-white rounded-[2px] border border-outline-variant/40 shadow-sm p-6 space-y-6">
            <h3 className="font-headline-sm text-headline-sm text-primary font-bold border-b border-outline-variant/20 pb-3">
              Vigência e Prazos
            </h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-outline mb-1">
                  <span>Tempo Decorrido</span>
                  <span>{elapsedPercent}%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${status === "Encerrada" ? "bg-slate-400" : status === "Alerta Vencimento" ? "bg-amber-500" : "bg-blue-600"}`}
                    style={{ width: `${elapsedPercent}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center text-body-sm">
                  <span className="text-outline font-medium">Assinatura:</span>
                  <span className="font-semibold text-on-surface">{formatarData(ata.dataAssinatura)}</span>
                </div>
                <div className="flex justify-between items-center text-body-sm">
                  <span className="text-outline font-medium">Publicação:</span>
                  <span className="font-semibold text-on-surface">{formatarData(ata.dataPublicacao)}</span>
                </div>
                <div className="flex justify-between items-center text-body-sm">
                  <span className="text-outline font-medium">Início Vigência:</span>
                  <span className="font-semibold text-on-surface">{formatarData(ata.inicioVigencia)}</span>
                </div>
                <div className="flex justify-between items-center text-body-sm border-t border-slate-100 pt-2">
                  <span className="text-outline font-bold">Fim Vigência:</span>
                  <span className={`font-bold ${status === "Alerta Vencimento" ? "text-error" : "text-on-surface"}`}>
                    {formatarData(ata.finalVigencia)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Documents & Attachments */}
          <div className="bg-white rounded-[2px] border border-outline-variant/40 shadow-sm p-6 space-y-4">
            <h3 className="font-headline-sm text-headline-sm text-primary font-bold border-b border-outline-variant/20 pb-3">
              Documentos Anexos
            </h3>

            {ata.possuiAnexo ? (
              <div className="space-y-3">
                <div className="p-3 bg-blue-50/50 rounded-[2px] border border-blue-100 flex items-center gap-3">
                  <span className="material-symbols-outlined text-blue-600 text-[28px]">picture_as_pdf</span>
                  <div className="min-w-0">
                    <p className="font-label-sm text-label-sm text-blue-900 truncate">ata_registro_precos.pdf</p>
                    <p className="text-[10px] text-blue-700">Tamanho: 1.2 MB</p>
                  </div>
                </div>
                <button type="button" className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-[#001736] text-[#001736] font-semibold text-label-sm rounded-[2px] hover:bg-slate-50 transition-colors">
                  <span className="material-symbols-outlined text-[18px]">download</span>
                  Baixar Documento
                </button>
              </div>
            ) : (
              <div className="text-center py-4 space-y-3">
                <span className="material-symbols-outlined text-outline text-[32px] block">draft</span>
                <p className="font-body-sm text-body-sm text-outline">Nenhum anexo associado a esta ata.</p>
                <button type="button" className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-dashed border-outline text-[#001736] font-semibold text-label-sm rounded-[2px] hover:bg-slate-50 transition-colors">
                  <span className="material-symbols-outlined text-[16px]">upload_file</span>
                  Fazer Upload
                </button>
              </div>
            )}
          </div>

          {/* Email Alerts Log */}
          <div className="bg-white rounded-[2px] border border-outline-variant/40 shadow-sm p-6 space-y-4">
            <h3 className="font-headline-sm text-headline-sm text-primary font-bold border-b border-outline-variant/20 pb-3">
              Alertas de Monitoramento
            </h3>

            <div className="space-y-3.5">
              <div className="flex gap-3 items-start">
                <span className="material-symbols-outlined text-blue-600 text-[20px] mt-0.5">check_circle</span>
                <div>
                  <p className="font-label-sm text-label-sm font-bold text-on-surface">Alerta de Cadastro Inicial</p>
                  <p className="text-[11px] text-outline">Enviado aos secretários no cadastro da ata.</p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <span className={elapsedPercent >= 50 ? "material-symbols-outlined text-blue-600 text-[20px] mt-0.5" : "material-symbols-outlined text-outline text-[20px] mt-0.5"}>
                  {elapsedPercent >= 50 ? "check_circle" : "radio_button_unchecked"}
                </span>
                <div>
                  <p className="font-label-sm text-label-sm font-bold text-on-surface">Alerta de 6 Meses</p>
                  <p className="text-[11px] text-outline">
                    {elapsedPercent >= 50 ? "Disparado no meio da vigência da ata." : "Aguardando 50% do tempo de vigência."}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <span className={elapsedPercent >= 75 ? "material-symbols-outlined text-blue-600 text-[20px] mt-0.5" : "material-symbols-outlined text-outline text-[20px] mt-0.5"}>
                  {elapsedPercent >= 75 ? "check_circle" : "radio_button_unchecked"}
                </span>
                <div>
                  <p className="font-label-sm text-label-sm font-bold text-on-surface">Alerta de 9 Meses (Aviso de Renovação)</p>
                  <p className="text-[11px] text-outline">
                    {elapsedPercent >= 75 ? "Disparado para solicitar renovação ou novo processo." : "Aguardando 75% do tempo de vigência."}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 items-start">
                <span className={diasParaVencer <= 15 ? "material-symbols-outlined text-blue-600 text-[20px] mt-0.5" : "material-symbols-outlined text-outline text-[20px] mt-0.5"}>
                  {diasParaVencer <= 15 ? "check_circle" : "radio_button_unchecked"}
                </span>
                <div>
                  <p className="font-label-sm text-label-sm font-bold text-on-surface">Alerta Final (Quinzenal)</p>
                  <p className="text-[11px] text-outline">
                    {diasParaVencer <= 15 ? "Envio recorrente na quinzena final de vigência." : "Aguardando 15 dias para expiração."}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
