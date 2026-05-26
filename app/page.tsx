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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-headline-lg text-headline-lg text-primary">Dashboard de Monitoramento</h2>
          <p className="font-body-md text-body-md text-outline">Visão consolidada das Atas de Registro de Preços vigentes.</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-surface-container-low text-on-surface-variant rounded-lg border border-outline-variant hover:bg-surface-container transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">calendar_today</span>
            Hoje: {formatHoje()}
          </button>
          <Link
            href="/atas"
            className="px-4 py-2 bg-primary-container text-on-primary-container rounded-lg font-label-md text-label-md flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <span className="material-symbols-outlined text-[20px]">description</span>
            Ver Todas as Atas
          </Link>
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-secondary-container text-on-secondary-container rounded-lg">
              <span className="material-symbols-outlined">assignment</span>
            </div>
            <span className="text-label-sm text-outline bg-surface-container px-2 py-1 rounded">Total</span>
          </div>
          <h3 className="font-headline-lg text-headline-lg text-primary">{total}</h3>
          <p className="font-body-sm text-body-sm text-outline mt-1">Total de ARPs registradas</p>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-primary-fixed text-on-primary-fixed rounded-lg">
              <span className="material-symbols-outlined">verified</span>
            </div>
            <span className="text-label-sm text-on-primary-fixed-variant bg-primary-fixed/30 px-2 py-1 rounded">
              {total > 0 ? Math.round((vigentes / total) * 100) : 0}% Ativas
            </span>
          </div>
          <h3 className="font-headline-lg text-headline-lg text-primary">{vigentes}</h3>
          <p className="font-body-sm text-body-sm text-outline mt-1">Atas Vigentes</p>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded-xl border border-error-container hover:shadow-lg transition-shadow relative overflow-hidden">
          <div className="absolute top-0 right-0 p-2 bg-error-container text-on-error-container">
            <span className="material-symbols-outlined text-sm">warning</span>
          </div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-tertiary-fixed text-on-tertiary-fixed rounded-lg">
              <span className="material-symbols-outlined">schedule</span>
            </div>
          </div>
          <h3 className="font-headline-lg text-headline-lg text-on-tertiary-fixed-variant">{vencendo30d}</h3>
          <p className="font-body-sm text-body-sm text-outline mt-1">Vencimento Próximo (30d)</p>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-error-container text-on-error-container rounded-lg">
              <span className="material-symbols-outlined">event_busy</span>
            </div>
          </div>
          <h3 className="font-headline-lg text-headline-lg text-error">{vencidas}</h3>
          <p className="font-body-sm text-body-sm text-outline mt-1">Atas Vencidas</p>
        </div>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Analytics Section */}
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant">
            <div className="flex justify-between items-center mb-6">
              <h4 className="font-headline-sm text-headline-sm text-primary">Status das ARPs por Secretaria</h4>
              <div className="bg-surface-container-low text-body-sm py-2 px-3 rounded-lg text-outline">
                Todos os Registros
              </div>
            </div>
            <div className="h-[300px] flex items-end justify-between gap-2 px-4">
              {chartItems.map((item) => {
                const totalSecVal = item.stats.ativas + item.stats.renovacao + item.stats.vencidas;
                const activeHeight = totalSecVal > 0 ? (item.stats.ativas / maxVal) * 100 : 0;
                const renewHeight = totalSecVal > 0 ? (item.stats.renovacao / maxVal) * 100 : 0;
                const expiredHeight = totalSecVal > 0 ? (item.stats.vencidas / maxVal) * 100 : 0;

                return (
                  <div key={item.name} className="flex-grow flex flex-col items-center gap-2 group">
                    <div className="w-full bg-primary-container/10 rounded-t-lg relative flex flex-col justify-end h-full overflow-hidden min-h-[4px]">
                      {expiredHeight > 0 && (
                        <div
                          className="bg-error w-full transition-all group-hover:opacity-90"
                          style={{ height: `${expiredHeight}%` }}
                          title={`${item.stats.vencidas} Vencidas`}
                        ></div>
                      )}
                      {renewHeight > 0 && (
                        <div
                          className="bg-tertiary-container w-full transition-all group-hover:opacity-90"
                          style={{ height: `${renewHeight}%` }}
                          title={`${item.stats.renovacao} Em Renovação`}
                        ></div>
                      )}
                      {activeHeight > 0 && (
                        <div
                          className="bg-primary-container w-full transition-all group-hover:opacity-90"
                          style={{ height: `${activeHeight}%` }}
                          title={`${item.stats.ativas} Ativas`}
                        ></div>
                      )}
                    </div>
                    <span className="text-label-sm text-outline">{item.name}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-4 mt-6 justify-center">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-primary-container"></span>
                <span className="text-label-sm text-outline">Ativas</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-tertiary-container"></span>
                <span className="text-label-sm text-outline">Em renovação</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-error"></span>
                <span className="text-label-sm text-outline">Vencidas</span>
              </div>
            </div>
          </div>

          {/* Timeline Section */}
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant">
            <h4 className="font-headline-sm text-headline-sm text-primary mb-6">Linha do Tempo de Vencimentos</h4>
            {proximosVencimentos.length === 0 ? (
              <p className="text-body-md text-outline py-4 text-center">Nenhum vencimento futuro registrado.</p>
            ) : (
              <div className="relative space-y-6 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-surface-container">
                {proximosVencimentos.map((ata) => {
                  const dataFinal = new Date(ata.finalVigencia);
                  const diasRestantes = Math.ceil((dataFinal.getTime() - hoje.getTime()) / (1000 * 3600 * 24));

                  let statusText = `Em ${diasRestantes} dias`;
                  let badgeClass = "text-outline bg-surface-container";
                  let iconClass = "bg-primary-fixed text-on-primary-fixed";
                  let iconName = "calendar_month";

                  if (diasRestantes === 0) {
                    statusText = "Hoje";
                    badgeClass = "text-error bg-error-container";
                    iconClass = "bg-error text-on-error";
                    iconName = "priority_high";
                  } else if (diasRestantes === 1) {
                    statusText = "Amanhã";
                    badgeClass = "text-error bg-error-container";
                    iconClass = "bg-error text-on-error";
                    iconName = "priority_high";
                  } else if (diasRestantes <= 15) {
                    badgeClass = "text-error bg-error-container";
                    iconClass = "bg-error text-on-error";
                    iconName = "priority_high";
                  } else if (diasRestantes <= 45) {
                    badgeClass = "text-on-tertiary-fixed-variant bg-tertiary-fixed/40";
                    iconClass = "bg-tertiary-fixed text-on-tertiary-fixed";
                    iconName = "timer";
                  }

                  return (
                    <div key={ata.id} className="relative pl-10 flex items-start gap-4">
                      <span className={`absolute left-0 w-6 h-6 rounded-full flex items-center justify-center ${iconClass}`}>
                        <span className="material-symbols-outlined text-[14px]">{iconName}</span>
                      </span>
                      <div className="flex-grow">
                        <div className="flex justify-between items-start">
                          <p className="font-label-md text-label-md text-on-surface">
                            ARP {ata.numero}/{ata.ano} - {ata.objeto}
                          </p>
                          <span className={`text-label-sm px-2 py-0.5 rounded ${badgeClass}`}>{statusText}</span>
                        </div>
                        <p className="text-body-sm text-outline">
                          {getSecretariaByObjeto(ata.objeto)} - Fornecedor: {ata.fornecedor}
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
        <div className="lg:col-span-4 space-y-8">
          {/* Recent Alerts List */}
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-primary">notification_important</span>
              <h4 className="font-headline-sm text-headline-sm text-primary">Alertas Recentes</h4>
            </div>
            <div className="space-y-4">
              {alertasReais.length === 0 ? (
                <div className="p-4 rounded-lg bg-surface-container-low border-l-4 border-outline">
                  <p className="font-label-md text-label-md text-on-surface">Nenhum alerta recente</p>
                  <p className="text-body-sm text-outline">Os alertas serão exibidos aqui conforme os jobs forem executados.</p>
                </div>
              ) : (
                alertasReais.map((alerta) => (
                  <div key={alerta.id} className="p-4 rounded-lg bg-surface-container-low border-l-4 border-outline">
                    <p className="font-label-md text-label-md text-on-surface">{formatAlertaTitle(alerta.tipoAlerta)}</p>
                    <p className="text-body-sm text-outline mb-2">Destinatários: {alerta.destinatarios}</p>
                    <span className="text-label-sm text-outline flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">done_all</span>
                      {getRelativeTime(alerta.dataEnvio)}
                    </span>
                  </div>
                ))
              )}
            </div>
            <Link
              href="/configuracoes"
              className="w-full mt-6 py-3 text-primary font-label-md text-label-md hover:underline flex items-center justify-center gap-2"
            >
              Gerenciar Secretarias e Alertas
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>

          {/* Calendar Summary Card */}
          <div className="bg-primary text-on-primary p-6 rounded-xl overflow-hidden relative">
            <div className="relative z-10">
              <h4 className="font-headline-sm text-headline-sm mb-4">Próximos Vencimentos</h4>
              <div className="space-y-4">
                {proximosVencimentos.length === 0 ? (
                  <p className="text-body-sm opacity-70">Nenhuma data de vencimento prevista.</p>
                ) : (
                  proximosVencimentos.slice(0, 2).map((ata) => {
                    const dateDetails = getDiaMes(ata.finalVigencia);
                    return (
                      <div key={ata.id} className="flex gap-4">
                        <div className="bg-on-primary-fixed-variant rounded flex flex-col items-center justify-center min-w-[48px] h-12">
                          <span className="text-[10px] uppercase font-bold opacity-60">{dateDetails.mes}</span>
                          <span className="text-lg font-bold leading-none">{dateDetails.dia}</span>
                        </div>
                        <div>
                          <p className="font-label-md text-label-md">ARP {ata.numero}</p>
                          <p className="text-body-sm opacity-70 truncate max-w-[180px]">{ata.objeto}</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              <Link
                href="/atas"
                className="mt-6 block text-center py-3 bg-on-primary-fixed-variant text-on-primary rounded-lg font-label-md hover:opacity-80 transition-opacity"
              >
                Acessar Atas
              </Link>
            </div>
            {/* Background Decor */}
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-on-primary-fixed-variant/20 rounded-full blur-3xl"></div>
          </div>

          {/* Mini Image Card */}
          <div className="rounded-xl overflow-hidden h-40 relative group">
            <img
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              alt="Prédio governamental moderno representativo"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuACHXNWFI35U4TNoI8Z4dm2hg0Zmj1-q455L7W9vceUm2Yv2O4gLTjy_AcsyodfgcyiX7OlHFOS9WEsbXreEEr1_DpfjpGE1SqFNiOQECj1diLK73kKXdbOGkpUy9QQzg3OCQZQda8joBqda7dlCSmSjU-n92jsYF5j3ZbnifnnvrK8onR5A1hSBp9WDjLB8HzU1l6SpTmVc1h1dHuAaAQXKNzM8wCr4qjxXw0rEKDjUcQuLBWRXsRdziur-S1c5Z_YTCZ1zrmxQGU"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-4">
              <div>
                <p className="text-on-primary font-label-md text-label-md">Controle de ARP</p>
                <p className="text-on-primary/70 text-body-sm">Vigência e Alertas Automatizados</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
