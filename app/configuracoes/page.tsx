import { prisma } from "@/lib/db";
import NovaSecretariaForm from "./NovaSecretariaForm";
import SecretariasTable from "./SecretariasTable";

export default async function ConfiguracoesPage() {
  const secretarias = await prisma.secretaria.findMany({
    orderBy: { nome: "asc" }
  });

  const historico = await prisma.historicoAlerta.findMany({
    orderBy: { dataEnvio: "desc" },
    take: 10,
  });

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Header Page Title */}
      <div>
        <h2 className="font-headline-lg text-headline-lg text-on-surface mb-2">Configuração de Alertas</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Gerencie a lista de transmissão e acompanhe o histórico de notificações automáticas enviadas pelo sistema.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Main Column: Transmission List and Management */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm flex flex-col gap-6">
            <div>
              <h3 className="font-title-lg text-title-lg text-on-surface mb-1 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[24px]">mail</span>
                Lista de Transmissão (Secretarias)
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Os contatos cadastrados abaixo receberão alertas automáticos de vigência de atas (início, 6 meses, 9 meses e quinzenais no último mês).
              </p>
            </div>

            <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant">
              <NovaSecretariaForm />
            </div>

            <SecretariasTable secretarias={secretarias} />
          </div>
        </div>

        {/* Right Column: Recent Alert History Logs */}
        <div className="lg:col-span-1">
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm flex flex-col gap-6">
            <div>
              <h3 className="font-title-lg text-title-lg text-on-surface mb-1 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[24px]">history</span>
                Histórico Recente
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Últimos disparos de e-mail efetuados pelo sistema de monitoramento automático.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {historico.length === 0 ? (
                <p className="text-center py-6 text-on-surface-variant font-body-sm bg-surface-container-low rounded-lg border border-outline-variant">
                  Nenhum alerta disparado recentemente.
                </p>
              ) : (
                historico.map((hist) => (
                  <div key={hist.id} className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-2 hover:bg-surface-container-high transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-primary-fixed-dim/20 text-primary-container border border-primary-container/10">
                        {hist.tipoAlerta}
                      </span>
                      <span className="text-[10px] text-outline">
                        {new Date(hist.dataEnvio).toLocaleString("pt-BR", {
                          dateStyle: "short",
                          timeStyle: "short"
                        })}
                      </span>
                    </div>
                    <div>
                      <p className="font-label-sm text-label-sm text-on-surface mb-1">
                        ARP ID: <span className="font-mono text-primary text-[11px]">{hist.arpId.substring(0, 8)}...</span>
                      </p>
                      <p className="text-[11px] text-outline truncate" title={hist.destinatarios}>
                        Para: {hist.destinatarios}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
