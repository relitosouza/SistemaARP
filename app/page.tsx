import Link from "next/link";
import { prisma } from "@/lib/db";

function getSecretariaByObjeto(objeto: string): string {
  const obj = objeto.toLowerCase();
  if (obj.includes("saude") || obj.includes("saúde") || obj.includes("médic") || obj.includes("medic") || obj.includes("hospital") || obj.includes("remedio") || obj.includes("remédio") || obj.includes("insumo")) {
    return "Saúde";
  }
  if (obj.includes("educ") || obj.includes("escola") || obj.includes("aluno") || obj.includes("creche") || obj.includes("merenda") || obj.includes("livro")) {
    return "Educação";
  }
  if (obj.includes("obra") || obj.includes("constru") || obj.includes("reforma") || obj.includes("asfalto") || obj.includes("paviment") || obj.includes("engenhar")) {
    return "Obras";
  }
  if (obj.includes("segur") || obj.includes("guarda") || obj.includes("vigil") || obj.includes("polic") || obj.includes("camer") || obj.includes("câmer")) {
    return "Segurança";
  }
  if (obj.includes("transp") || obj.includes("frota") || obj.includes("veicul") || obj.includes("veícul") || obj.includes("carro") || obj.includes("onibus") || obj.includes("ônibus")) {
    return "Transportes";
  }
  return "Administração";
}

export default async function Home() {
  const atas = await prisma.arp.findMany();
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const total = atas.length;
  const vencidas = atas.filter((a) => new Date(a.finalVigencia).getTime() < hoje.getTime()).length;

  const vencendo30d = atas.filter((a) => {
    const dataFinal = new Date(a.finalVigencia);
    if (dataFinal.getTime() < hoje.getTime()) return false;
    const dias = (dataFinal.getTime() - hoje.getTime()) / (1000 * 3600 * 24);
    return dias <= 30;
  }).length;

  const vigentes = total - vencidas;

  // Caching / categorizing by department
  const secretariaStats = {
    Saúde: { ativas: 0, renovacao: 0, vencidas: 0 },
    Educação: { ativas: 0, renovacao: 0, vencidas: 0 },
    Administração: { ativas: 0, renovacao: 0, vencidas: 0 },
    Obras: { ativas: 0, renovacao: 0, vencidas: 0 },
    Segurança: { ativas: 0, renovacao: 0, vencidas: 0 },
  };

  atas.forEach((ata) => {
    const sec = getSecretariaByObjeto(ata.objeto);
    const dataFim = new Date(ata.finalVigencia);
    const isVencida = dataFim.getTime() < hoje.getTime();

    const category = (secretariaStats[sec as keyof typeof secretariaStats] ? sec : "Administração") as keyof typeof secretariaStats;

    if (isVencida) {
      secretariaStats[category].vencidas++;
    } else if (ata.renovacao) {
      secretariaStats[category].renovacao++;
    } else {
      secretariaStats[category].ativas++;
    }
  });

  const maxVal = Math.max(
    ...Object.values(secretariaStats).map((s) => s.ativas + s.renovacao + s.vencidas),
    1
  );

  const chartItems = [
    { name: "Saúde", stats: secretariaStats.Saúde },
    { name: "Educ.", stats: secretariaStats.Educação },
    { name: "Admin.", stats: secretariaStats.Administração },
    { name: "Obras", stats: secretariaStats.Obras },
    { name: "Segur.", stats: secretariaStats.Segurança },
  ];

  // Fetching upcoming expirations (proximos vencimentos)
  const proximosVencimentos = atas
    .filter((a) => new Date(a.finalVigencia).getTime() >= hoje.getTime())
    .sort((a, b) => new Date(a.finalVigencia).getTime() - new Date(b.finalVigencia).getTime())
    .slice(0, 3);

  // Fetching recent alerts (alertas recentes)
  const alertasReais = await prisma.historicoAlerta.findMany({
    orderBy: { dataEnvio: "desc" },
    take: 3,
  });

  const formatAlertaTitle = (tipo: string) => {
    switch (tipo) {
      case "INICIO":
        return "Início de Vigência Registrado";
      case "6_MESES":
        return "Alerta de 6 Meses de Vigência";
      case "9_MESES":
        return "Alerta de 9 Meses de Vigência";
      case "QUINZENAL_FINAL":
        return "Notificação de Vencimento Crítico";
      default:
        return `Alerta: ${tipo}`;
    }
  };

  const getRelativeTime = (date: Date) => {
    const diffMs = hoje.getTime() - new Date(date).getTime();
    const diffMin = Math.floor(diffMs / (1000 * 60));
    const diffHrs = Math.floor(diffMs / (1000 * 3600));

    if (diffMin < 60) return `Enviado há ${Math.max(diffMin, 1)}m`;
    if (diffHrs < 24) return `Enviado há ${diffHrs}h`;
    return `Enviado em ${new Date(date).toLocaleDateString("pt-BR")}`;
  };

  const getDiaMes = (dateStr: string | Date) => {
    const d = new Date(dateStr);
    const meses = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
    return {
      dia: String(d.getDate()).padStart(2, "0"),
      mes: meses[d.getMonth()],
    };
  };

  const formatHoje = () => {
    const d = new Date();
    const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    return `${d.getDate()} ${meses[d.getMonth()]} ${d.getFullYear()}`;
  };

  return (
    <>
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-fade-in">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold">Dashboard de Monitoramento</h2>
          <p className="font-body-md text-body-md text-outline">Visão consolidada das Atas de Registro de Preços vigentes.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-surface-container-low text-on-surface-variant rounded-[2px] border border-outline-variant/50 hover:bg-surface-container transition-colors flex items-center gap-2 text-body-sm font-medium">
            <span className="material-symbols-outlined text-[18px]">calendar_today</span>
            Hoje: {formatHoje()}
          </button>
          <Link
            href="/atas"
            className="px-4 py-2 bg-[#001736] text-white rounded-[2px] font-label-md text-label-md flex items-center gap-2 hover:bg-[#001736]/90 transition-all border border-[#001736]/20 active:scale-[0.98] duration-100"
          >
            <span className="material-symbols-outlined text-[18px]">description</span>
            Ver Todas as Atas
          </Link>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1 */}
        <Link
          href="/atas"
          className="block bg-white p-6 rounded-[2px] border border-outline-variant/40 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:border-outline-variant/80 transition-all duration-200 animate-fade-in-up"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-slate-50 border border-slate-200/60 text-slate-700 rounded-[2px] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">assignment</span>
            </div>
            <span className="text-[10px] font-bold tracking-wider text-outline uppercase bg-surface-container px-2 py-0.5 rounded-[2px]">Total</span>
          </div>
          <h3 className="font-headline-xl text-headline-xl text-primary font-bold leading-none">{total}</h3>
          <p className="font-body-sm text-[13px] text-outline mt-2 font-medium">Total de ARPs registradas</p>
        </Link>

        {/* Card 2 */}
        <Link
          href="/atas?status=Vigente"
          className="block bg-white p-6 rounded-[2px] border border-outline-variant/40 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:border-outline-variant/80 transition-all duration-200 animate-fade-in-up anim-delay-100"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-blue-50/60 border border-blue-200/30 text-blue-700 rounded-[2px] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">verified</span>
            </div>
            <span className="text-[10px] font-bold tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-[2px] uppercase">
              {total > 0 ? Math.round((vigentes / total) * 100) : 0}% Ativas
            </span>
          </div>
          <h3 className="font-headline-xl text-headline-xl text-primary font-bold leading-none">{vigentes}</h3>
          <p className="font-body-sm text-[13px] text-outline mt-2 font-medium">Atas Vigentes</p>
        </Link>

        {/* Card 3 */}
        <Link
          href="/atas?status=Vencendo30"
          className="block bg-white p-6 rounded-[2px] border border-outline-variant/40 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:border-outline-variant/80 transition-all duration-200 animate-fade-in-up anim-delay-200 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-1 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider px-2 rounded-bl-[2px]">
            Atenção
          </div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-amber-50/80 border border-amber-200/30 text-amber-700 rounded-[2px] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">schedule</span>
            </div>
          </div>
          <h3 className="font-headline-xl text-headline-xl text-[#b46d00] font-bold leading-none">{vencendo30d}</h3>
          <p className="font-body-sm text-[13px] text-outline mt-2 font-medium">Vencimento Próximo (30d)</p>
        </Link>

        {/* Card 4 */}
        <Link
          href="/atas?status=Encerrada"
          className="block bg-white p-6 rounded-[2px] border border-outline-variant/40 hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:border-outline-variant/80 transition-all duration-200 animate-fade-in-up anim-delay-300"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-rose-50 border border-rose-200/30 text-rose-700 rounded-[2px] flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">event_busy</span>
            </div>
          </div>
          <h3 className="font-headline-xl text-headline-xl text-error font-bold leading-none">{vencidas}</h3>
          <p className="font-body-sm text-[13px] text-outline mt-2 font-medium">Atas Vencidas</p>
        </Link>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Analytics Section */}
        <div className="lg:col-span-8 space-y-8 animate-fade-in-up anim-delay-200">
          <div className="bg-white p-6 rounded-[2px] border border-outline-variant/40 shadow-sm">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-outline-variant/20">
              <h4 className="font-headline-sm text-headline-sm text-primary font-bold tracking-tight">Status das ARPs por Secretaria</h4>
              <div className="bg-surface-container-low text-[12px] font-semibold py-1.5 px-3 rounded-[2px] text-outline border border-outline-variant/20">
                Todos os Registros
              </div>
            </div>
            
            {/* Custom chart with grid lines */}
            <div className="h-[280px] relative flex items-end justify-between gap-6 px-4 pt-8 border-b border-outline-variant/30">
              {/* Background Grid Lines */}
              <div className="absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between pointer-events-none opacity-40">
                <div className="w-full border-t border-dashed border-outline-variant/60"></div>
                <div className="w-full border-t border-dashed border-outline-variant/60"></div>
                <div className="w-full border-t border-dashed border-outline-variant/60"></div>
                <div className="w-full border-t border-dashed border-outline-variant/60"></div>
              </div>

              {chartItems.map((item) => {
                const totalSecVal = item.stats.ativas + item.stats.renovacao + item.stats.vencidas;
                const activeHeight = totalSecVal > 0 ? (item.stats.ativas / maxVal) * 100 : 0;
                const renewHeight = totalSecVal > 0 ? (item.stats.renovacao / maxVal) * 100 : 0;
                const expiredHeight = totalSecVal > 0 ? (item.stats.vencidas / maxVal) * 100 : 0;

                return (
                  <div key={item.name} className="flex-grow flex flex-col items-center gap-2 group z-10">
                    <div className="w-8 md:w-10 bg-slate-50 border border-outline-variant/20 rounded-t-[2px] relative flex flex-col justify-end h-full overflow-hidden min-h-[4px] hover:bg-slate-100/50 transition-colors">
                      {expiredHeight > 0 && (
                        <div
                          className="bg-error w-full transition-all group-hover:opacity-90"
                          style={{ height: `${expiredHeight}%` }}
                          title={`${item.stats.vencidas} Vencidas`}
                        ></div>
                      )}
                      {renewHeight > 0 && (
                        <div
                          className="bg-amber-500 w-full transition-all group-hover:opacity-90"
                          style={{ height: `${renewHeight}%` }}
                          title={`${item.stats.renovacao} Em Renovação`}
                        ></div>
                      )}
                      {activeHeight > 0 && (
                        <div
                          className="bg-[#002b5c] w-full transition-all group-hover:opacity-90"
                          style={{ height: `${activeHeight}%` }}
                          title={`${item.stats.ativas} Ativas`}
                        ></div>
                      )}
                    </div>
                    <span className="text-[12px] font-semibold text-outline mt-1">{item.name}</span>
                  </div>
                );
              })}
            </div>
            
            {/* Chart Legend */}
            <div className="flex gap-6 mt-6 justify-center text-[12px] font-medium">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#002b5c]"></span>
                <span className="text-outline">Ativas</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-amber-500"></span>
                <span className="text-outline">Em renovação</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-error"></span>
                <span className="text-outline">Vencidas</span>
              </div>
            </div>
          </div>

          {/* Timeline Section */}
          <div className="bg-white p-6 rounded-[2px] border border-outline-variant/40 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-outline-variant/20">
              <h4 className="font-headline-sm text-headline-sm text-primary font-bold tracking-tight">Linha do Tempo de Vencimentos</h4>
              <Link
                href="/atas?status=Alerta Vencimento"
                className="text-body-sm font-semibold text-[#001736] hover:text-opacity-80 flex items-center gap-1.5 transition-colors self-end sm:self-auto"
              >
                Ver todas que estão pra vencer
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
            </div>
            {proximosVencimentos.length === 0 ? (
              <p className="text-body-md text-outline py-4 text-center">Nenhum vencimento futuro registrado.</p>
            ) : (
              <div className="relative space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1px] before:bg-outline-variant/50">
                {proximosVencimentos.map((ata) => {
                  const dataFinal = new Date(ata.finalVigencia);
                  const diasRestantes = Math.ceil((dataFinal.getTime() - hoje.getTime()) / (1000 * 3600 * 24));

                  let statusText = `Em ${diasRestantes} dias`;
                  let badgeClass = "text-outline bg-surface-container border border-outline-variant/30";
                  let iconClass = "bg-slate-100 border border-slate-300 text-slate-700";
                  let iconName = "calendar_month";

                  if (diasRestantes === 0) {
                    statusText = "Hoje";
                    badgeClass = "text-error bg-rose-50 border border-rose-200/50";
                    iconClass = "bg-error text-white";
                    iconName = "priority_high";
                  } else if (diasRestantes === 1) {
                    statusText = "Amanhã";
                    badgeClass = "text-[#b46d00] bg-amber-50 border border-amber-200/50";
                    iconClass = "bg-amber-500 text-white";
                    iconName = "priority_high";
                  } else if (diasRestantes <= 15) {
                    badgeClass = "text-error bg-rose-50 border border-rose-200/50";
                    iconClass = "bg-error text-white";
                    iconName = "priority_high";
                  } else if (diasRestantes <= 45) {
                    badgeClass = "text-[#b46d00] bg-amber-50 border border-amber-200/50";
                    iconClass = "bg-amber-500 text-white";
                    iconName = "timer";
                  }

                  return (
                    <div key={ata.id} className="relative pl-10 flex items-start gap-4 hover:translate-x-0.5 transition-transform duration-200 group">
                      <span className={`absolute left-0 w-6 h-6 rounded-[2px] flex items-center justify-center z-10 transition-colors ${iconClass}`}>
                        <span className="material-symbols-outlined text-[13px]">{iconName}</span>
                      </span>
                      <div className="flex-grow">
                        <div className="flex justify-between items-start">
                          <p className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors font-bold">
                            ARP {ata.numero}/{ata.ano} - {ata.objeto}
                          </p>
                          <span className={`text-[11px] font-bold tracking-wide uppercase px-2 py-0.5 rounded-[2px] ${badgeClass}`}>{statusText}</span>
                        </div>
                        <p className="text-body-sm text-[13px] text-outline mt-1 font-medium">
                          Secretaria: {getSecretariaByObjeto(ata.objeto)} &bull; Fornecedor: {ata.fornecedor}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Alerts & Side Actions */}
        <div className="lg:col-span-4 space-y-8 animate-fade-in-up anim-delay-300">
          {/* Recent Alerts List */}
          <div className="bg-white p-6 rounded-[2px] border border-outline-variant/40 shadow-sm">
            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-outline-variant/20">
              <span className="material-symbols-outlined text-primary text-[22px]">notification_important</span>
              <h4 className="font-headline-sm text-headline-sm text-primary font-bold tracking-tight">Alertas Recentes</h4>
            </div>
            <div className="space-y-4">
              {alertasReais.length === 0 ? (
                <div className="p-4 rounded-[2px] bg-slate-50 border border-outline-variant/30 border-l-2 border-slate-400">
                  <p className="font-label-md text-label-md text-on-surface font-semibold">Nenhum alerta recente</p>
                  <p className="text-body-sm text-[13px] text-outline mt-1 font-medium">Os alertas serão exibidos aqui conforme os jobs forem executados.</p>
                </div>
              ) : (
                alertasReais.map((alerta) => (
                  <div key={alerta.id} className="p-4 rounded-[2px] bg-slate-50 border border-outline-variant/30 border-l-2 border-[#002b5c] hover:bg-slate-100/50 transition-colors">
                    <p className="font-label-md text-label-md text-on-surface font-semibold">{formatAlertaTitle(alerta.tipoAlerta)}</p>
                    <p className="text-body-sm text-[13px] text-outline mt-1 font-medium mb-2 leading-snug">Destinatários: {alerta.destinatarios}</p>
                    <span className="text-[11px] font-bold text-outline uppercase flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">done_all</span>
                      {getRelativeTime(alerta.dataEnvio)}
                    </span>
                  </div>
                ))
              )}
            </div>
            <Link
              href="/configuracoes"
              className="w-full mt-6 py-2 border border-outline-variant/30 rounded-[2px] bg-slate-50 hover:bg-slate-100 text-[#002b5c] font-label-md text-label-md transition-colors flex items-center justify-center gap-2"
            >
              Gerenciar Secretarias e Alertas
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>

          {/* Calendar Summary Card */}
          <div className="bg-[#001736] border border-[#001736]/20 p-6 rounded-[2px] overflow-hidden relative shadow-md">
            <div className="relative z-10">
              <h4 className="font-headline-sm text-headline-sm text-white mb-4 font-bold tracking-tight">Próximos Vencimentos</h4>
              <div className="space-y-4">
                {proximosVencimentos.length === 0 ? (
                  <p className="text-body-sm text-white/60">Nenhuma data de vencimento prevista.</p>
                ) : (
                  proximosVencimentos.slice(0, 2).map((ata) => {
                    const dateDetails = getDiaMes(ata.finalVigencia);
                    return (
                      <div key={ata.id} className="flex gap-4 items-center">
                        <div className="bg-white/10 border border-white/10 rounded-[2px] flex flex-col items-center justify-center min-w-[48px] h-12">
                          <span className="text-[10px] uppercase font-bold text-white/55 leading-none mb-1">{dateDetails.mes}</span>
                          <span className="text-lg font-bold leading-none text-white">{dateDetails.dia}</span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-label-md text-label-md text-white font-semibold">ARP {ata.numero}</p>
                          <p className="text-body-sm text-[13px] text-white/60 truncate max-w-[180px] font-medium leading-snug">{ata.objeto}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <Link
                href="/atas"
                className="mt-6 block text-center py-2.5 bg-[#ffb95f] text-[#2a1700] rounded-[2px] font-label-md hover:bg-[#ffb95f]/90 transition-all text-body-sm font-bold active:scale-[0.98]"
              >
                Acessar Atas
              </Link>
            </div>
            {/* Background Decor */}
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-white/5 rounded-full blur-3xl"></div>
          </div>

          {/* Mini Image Card */}
          <div className="rounded-[2px] overflow-hidden h-40 relative group border border-outline-variant/30 shadow-sm">
            <img
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              alt="Prédio governamental moderno representativo"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuACHXNWFI35U4TNoI8Z4dm2hg0Zmj1-q455L7W9vceUm2Yv2O4gLTjy_AcsyodfgcyiX7OlHFOS9WEsbXreEEr1_DpfjpGE1SqFNiOQECj1diLK73kKXdbOGkpUy9QQzg3OCQZQda8joBqda7dlCSmSjU-n92jsYF5j3ZbnifnnvrK8onR5A1hSBp9WDjLB8HzU1l6SpTmVc1h1dHuAaAQXKNzM8wCr4qjxXw0rEKDjUcQuLBWRXsRdziur-S1c5Z_YTCZ1zrmxQGU"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-4">
              <div>
                <p className="text-white font-label-md text-label-md font-bold">Controle de ARP</p>
                <p className="text-white/70 text-body-sm text-[13px] font-medium leading-snug">Vigência e Alertas Automatizados</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
