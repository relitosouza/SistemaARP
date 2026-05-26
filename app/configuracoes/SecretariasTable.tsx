"use client";

import { useTransition } from "react";
import { toggleSecretaria, deleteSecretaria } from "@/app/actions/secretariaActions";

interface Secretaria {
  id: string;
  nome: string;
  email: string;
  ativo: boolean;
}

interface SecretariasTableProps {
  secretarias: Secretaria[];
}

export default function SecretariasTable({ secretarias }: SecretariasTableProps) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      await toggleSecretaria(id, !currentStatus);
    });
  };

  const handleDelete = (id: string, nome: string) => {
    if (confirm(`Tem certeza que deseja excluir a secretaria "${nome}" da lista de transmissão?`)) {
      startTransition(async () => {
        await deleteSecretaria(id);
      });
    }
  };

  return (
    <div className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container text-on-surface-variant border-b border-outline-variant">
              <th className="px-6 py-4 font-label-md text-label-md uppercase tracking-wider">Secretaria</th>
              <th className="px-6 py-4 font-label-md text-label-md uppercase tracking-wider">E-mail de Contato</th>
              <th className="px-6 py-4 font-label-md text-label-md uppercase tracking-wider text-center">Status</th>
              <th className="px-6 py-4 font-label-md text-label-md uppercase tracking-wider text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {secretarias.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-on-surface-variant font-body-md">
                  Nenhuma secretaria cadastrada na lista de transmissão.
                </td>
              </tr>
            ) : (
              secretarias.map((sec) => (
                <tr key={sec.id} className="hover:bg-surface-container-low transition-colors group">
                  <td className="px-6 py-4">
                    <p className="font-label-md text-label-md font-bold text-primary">{sec.nome}</p>
                    <p className="text-[10px] text-outline">Transmissão Ativa</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-body-sm text-body-sm text-on-surface">{sec.email}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleToggle(sec.id, sec.ativo)}
                      disabled={isPending}
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border transition-colors ${
                        sec.ativo
                          ? "bg-primary-fixed-dim/20 text-primary-container border-primary-container/20 hover:bg-primary-fixed-dim/35"
                          : "bg-surface-container-highest text-outline border-outline hover:bg-surface-container-high"
                      }`}
                    >
                      {sec.ativo ? "Ativo" : "Inativo"}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleToggle(sec.id, sec.ativo)}
                        disabled={isPending}
                        className="p-2 text-secondary hover:bg-secondary-container/20 rounded-lg transition-colors"
                        title={sec.ativo ? "Desativar" : "Ativar"}
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {sec.ativo ? "check_box" : "check_box_outline_blank"}
                        </span>
                      </button>
                      <button
                        onClick={() => handleDelete(sec.id, sec.nome)}
                        disabled={isPending}
                        className="p-2 text-error hover:bg-error-container/20 rounded-lg transition-colors"
                        title="Excluir"
                      >
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
