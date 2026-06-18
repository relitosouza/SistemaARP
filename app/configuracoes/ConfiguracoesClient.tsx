"use client";

import { useState, useTransition, useMemo } from "react";
import { addSecretaria, updateSecretaria, toggleSecretaria, deleteSecretaria } from "@/app/actions/secretariaActions";

interface Secretaria {
  id: string;
  nome: string;
  email: string;
  responsavel: string | null;
  emailsSecundarios: string | null;
  alertasCriticos: boolean;
  ativo: boolean;
}

interface ConfiguracoesClientProps {
  initialSecretarias: Secretaria[];
}

export default function ConfiguracoesClient({ initialSecretarias }: ConfiguracoesClientProps) {
  const [secretarias, setSecretarias] = useState<Secretaria[]>(initialSecretarias);
  const [isPending, startTransition] = useTransition();

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [deptFilter, setDeptFilter] = useState("Todas as Secretarias");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentSecretaria, setCurrentSecretaria] = useState<Secretaria | null>(null);

  // Form State
  const [nome, setNome] = useState("");
  const [responsavel, setResponsavel] = useState("");
  const [email, setEmail] = useState("");
  const [emailsSecundarios, setEmailsSecundarios] = useState("");
  const [alertasCriticos, setAlertasCriticos] = useState(true);

  // Toast Notification State
  const [toast, setToast] = useState({ show: false, message: "" });

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const showToast = (msg: string) => {
    setToast({ show: true, message: msg });
    setTimeout(() => {
      setToast({ show: false, message: "" });
    }, 3000);
  };

  const openAddModal = () => {
    setCurrentSecretaria(null);
    setNome("");
    setResponsavel("");
    setEmail("");
    setEmailsSecundarios("");
    setAlertasCriticos(true);
    setIsModalOpen(true);
  };

  const openEditModal = (sec: Secretaria) => {
    setCurrentSecretaria(sec);
    setNome(sec.nome);
    setResponsavel(sec.responsavel || "");
    setEmail(sec.email);
    setEmailsSecundarios(sec.emailsSecundarios || "");
    setAlertasCriticos(!!sec.alertasCriticos);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentSecretaria(null);
  };

  const handleToggle = (id: string, currentStatus: boolean) => {
    startTransition(async () => {
      await toggleSecretaria(id, !currentStatus);
      setSecretarias((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ativo: !currentStatus } : s))
      );
      showToast(`Contato ${!currentStatus ? "ativado" : "desativado"} com sucesso!`);
    });
  };

  const handleDelete = (id: string, nomeSec: string) => {
    if (confirm(`Tem certeza que deseja excluir a secretaria "${nomeSec}" da lista de transmissão?`)) {
      startTransition(async () => {
        await deleteSecretaria(id);
        setSecretarias((prev) => prev.filter((s) => s.id !== id));
        showToast("Contato excluído com sucesso!");
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !email) return;

    startTransition(async () => {
      const formData = new FormData();
      formData.append("nome", nome);
      formData.append("email", email);
      formData.append("responsavel", responsavel);
      formData.append("emailsSecundarios", emailsSecundarios);
      formData.append("alertasCriticos", alertasCriticos ? "true" : "false");

      if (currentSecretaria) {
        await updateSecretaria(currentSecretaria.id, formData);
        setSecretarias((prev) =>
          prev.map((s) =>
            s.id === currentSecretaria.id
              ? {
                  ...s,
                  nome,
                  email,
                  responsavel,
                  emailsSecundarios,
                  alertasCriticos,
                }
              : s
          )
        );
        showToast("Contato atualizado com sucesso!");
      } else {
        const newSec = await addSecretaria(formData);
        if (newSec) {
          setSecretarias((prev) => [...prev, newSec]);
          showToast("Contato cadastrado com sucesso!");
        }
      }
      closeModal();
    });
  };

  // Helper to extract department initials (e.g. "Secretaria de Saúde" -> "SA")
  const getInitials = (nomeSec: string) => {
    const parts = nomeSec.replace("Secretaria de ", "").replace("Secretaria do ", "").replace("Secretaria Municipal de ", "").split(" ");
    const importantParts = parts.filter(p => !["de", "do", "da", "dos", "das", "e"].includes(p.toLowerCase()));
    if (importantParts.length >= 2) {
      return (importantParts[0][0] + importantParts[1][0]).toUpperCase();
    }
    if (importantParts.length === 1 && importantParts[0]) {
      return importantParts[0].substring(0, 2).toUpperCase();
    }
    return "SC";
  };

  // Helper to get color classes for initials badge
  const getBadgeColors = (nomeSec: string) => {
    const lower = nomeSec.toLowerCase();
    if (lower.includes("educ")) {
      return "bg-primary-container text-on-primary-container";
    }
    if (lower.includes("saud") || lower.includes("saúd")) {
      return "bg-tertiary-container text-on-tertiary-container";
    }
    if (lower.includes("obra")) {
      return "bg-secondary-container text-on-secondary-container";
    }
    return "bg-surface-container-highest text-on-surface-variant";
  };

  // Filtered Secretarias list
  const filteredSecretarias = useMemo(() => {
    return secretarias.filter((sec) => {
      const matchesSearch =
        sec.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (sec.responsavel && sec.responsavel.toLowerCase().includes(searchTerm.toLowerCase())) ||
        sec.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept =
        deptFilter === "Todas as Secretarias" ||
        sec.nome.toLowerCase().includes(deptFilter.toLowerCase());

      return matchesSearch && matchesDept;
    });
  }, [secretarias, searchTerm, deptFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filteredSecretarias.length / itemsPerPage) || 1;
  const paginatedSecretarias = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredSecretarias.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredSecretarias, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Stats calculation
  const totalDestinatarios = secretarias.filter((s) => s.ativo).length;
  const totalAlertasOn = secretarias.filter((s) => s.alertasCriticos).length;
  const alertasCriticosPercent = secretarias.length > 0 ? Math.round((totalAlertasOn / secretarias.length) * 100) : 100;
  const secretariasConfiguradas = secretarias.length;

  return (
    <div className="flex-1 w-full space-y-8 animate-fade-in">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <nav className="flex items-center gap-2 text-label-sm font-label-sm text-on-secondary-container mb-2">
            <span>Configurações</span>
            <span className="material-symbols-outlined !text-sm">chevron_right</span>
            <span className="text-on-surface">Contatos das Secretarias</span>
          </nav>
          <h2 className="font-headline-lg text-headline-lg text-primary mb-2 font-bold">Gestão de Contatos das Secretarias</h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
            Gerencie os endereços de e-mail que receberão as notificações automáticas de vigência das Atas de Registro de Preços.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-[#001736] text-white px-6 py-3 rounded-[2px] font-label-md text-label-md font-bold flex items-center gap-2 hover:bg-[#001736]/90 transition-all border border-[#001736]/20 active:scale-[0.98] duration-100 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]">person_add</span>
          Adicionar Novo Contato
        </button>
      </div>

      {/* Filters & Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white border border-outline-variant/40 p-5 rounded-[2px] flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="bg-primary-fixed w-12 h-12 rounded-[2px] flex items-center justify-center text-primary-container">
            <span className="material-symbols-outlined text-[24px]">mail</span>
          </div>
          <div>
            <p className="text-label-sm font-label-sm text-outline">Total de Destinatários</p>
            <p className="text-headline-sm font-headline-sm text-primary font-bold">{totalDestinatarios} Ativos</p>
          </div>
        </div>
        <div className="bg-white border border-outline-variant/40 p-5 rounded-[2px] flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="bg-secondary-fixed w-12 h-12 rounded-[2px] flex items-center justify-center text-on-secondary-fixed">
            <span className="material-symbols-outlined text-[24px]">emergency_home</span>
          </div>
          <div>
            <p className="text-label-sm font-label-sm text-outline">Alertas Críticos</p>
            <p className="text-headline-sm font-headline-sm text-primary font-bold">{alertasCriticosPercent}% On</p>
          </div>
        </div>
        <div className="bg-white border border-outline-variant/40 p-5 rounded-[2px] flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
          <div className="bg-tertiary-fixed w-12 h-12 rounded-[2px] flex items-center justify-center text-on-tertiary-fixed">
            <span className="material-symbols-outlined text-[24px]">domain_verification</span>
          </div>
          <div>
            <p className="text-label-sm font-label-sm text-outline">Secretarias Configuradas</p>
            <p className="text-headline-sm font-headline-sm text-primary font-bold">{secretariasConfiguradas}/22</p>
          </div>
        </div>
      </div>

      {/* Data Table Card */}
      <div className="bg-white border border-outline-variant/40 rounded-[2px] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-outline-variant/20 flex flex-wrap gap-4 justify-between items-center bg-white">
          <h3 className="font-headline-sm text-headline-sm text-primary font-bold">Contatos Cadastrados</h3>
          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">search</span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                placeholder="Buscar secretaria ou responsável..."
                className="pl-9 pr-4 py-2 bg-slate-50 border border-outline-variant/30 rounded-[2px] text-body-sm focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none w-64"
              />
            </div>
            {/* Select Filter */}
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">filter_list</span>
              <select
                value={deptFilter}
                onChange={(e) => { setDeptFilter(e.target.value); setCurrentPage(1); }}
                className="pl-9 pr-8 py-2 bg-slate-50 border border-outline-variant/30 rounded-[2px] text-body-sm focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="Todas as Secretarias">Todas as Secretarias</option>
                <option value="Educação">Educação</option>
                <option value="Saúde">Saúde</option>
                <option value="Obras">Obras</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50">
              <tr className="border-b border-outline-variant/40 text-outline">
                <th className="px-6 py-4 font-label-md text-label-md">Secretaria</th>
                <th className="px-6 py-4 font-label-md text-label-md">Responsável</th>
                <th className="px-6 py-4 font-label-md text-label-md">E-mail Principal</th>
                <th className="px-6 py-4 font-label-md text-label-md">E-mails Secundários</th>
                <th className="px-6 py-4 font-label-md text-label-md">Status</th>
                <th className="px-6 py-4 font-label-md text-label-md text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {paginatedSecretarias.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-outline font-body-md">
                    Nenhum contato cadastrado ou encontrado.
                  </td>
                </tr>
              ) : (
                paginatedSecretarias.map((sec, index) => {
                  const secondaries = sec.emailsSecundarios
                    ? sec.emailsSecundarios.split(",").map((e) => e.trim()).filter(Boolean)
                    : [];

                  return (
                    <tr
                      key={sec.id}
                      className={`hover:bg-slate-50/70 transition-colors group ${
                        index % 2 === 1 ? "bg-slate-50/20" : ""
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-[2px] flex items-center justify-center font-bold text-xs uppercase tracking-wider shadow-sm ${getBadgeColors(
                              sec.nome
                            )}`}
                          >
                            {getInitials(sec.nome)}
                          </div>
                          <span className="font-body-md text-body-md font-bold text-primary">
                            {sec.nome}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-body-sm text-body-sm text-on-surface font-medium">
                        {sec.responsavel || <span className="text-outline italic">Não informado</span>}
                      </td>
                      <td className="px-6 py-4 font-body-sm text-body-sm text-outline font-medium">
                        {sec.email}
                      </td>
                      <td className="px-6 py-4">
                        {secondaries.length > 0 ? (
                          <div className="flex -space-x-1">
                            <div
                              className="w-7 h-7 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-700 hover:bg-slate-200 transition-colors shadow-sm cursor-help"
                              title={secondaries.join(", ")}
                            >
                              +{secondaries.length}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-outline italic">Nenhum</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggle(sec.id, sec.ativo)}
                          disabled={isPending}
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold transition-all border shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                            sec.ativo
                              ? "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100"
                              : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${sec.ativo ? "bg-blue-500 animate-pulse" : "bg-slate-400"}`}></span>
                          {sec.ativo ? "Ativo" : "Inativo"}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEditModal(sec)}
                            className="p-1.5 text-primary hover:bg-[#001736]/10 rounded-[2px] transition-colors cursor-pointer"
                            title="Editar"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(sec.id, sec.nome)}
                            className="p-1.5 text-error hover:bg-rose-50 rounded-[2px] transition-colors cursor-pointer"
                            title="Excluir"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 bg-white border-t border-outline-variant/20 flex items-center justify-between">
            <p className="text-body-sm text-outline font-medium">
              Exibindo {paginatedSecretarias.length} de {filteredSecretarias.length} secretarias
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-outline-variant/35 rounded-[2px] hover:bg-slate-50 transition-colors disabled:opacity-40 font-body-sm text-body-sm font-semibold cursor-pointer"
              >
                Anterior
              </button>
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`w-7 h-7 rounded-[2px] font-label-sm text-label-sm transition-all border ${
                      currentPage === page
                        ? "bg-[#001736] text-white border-[#001736]"
                        : "bg-white text-outline border-outline-variant/30 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-outline-variant/35 rounded-[2px] hover:bg-slate-50 transition-colors disabled:opacity-40 font-body-sm text-body-sm font-semibold cursor-pointer"
              >
                Próximo
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Additional Help Banner */}
      <div className="p-6 bg-primary-container rounded-[2px] border border-outline-variant/20 flex items-start gap-4 text-white shadow-sm">
        <span className="material-symbols-outlined text-[36px] text-white/70">info</span>
        <div>
          <h4 className="font-headline-sm text-headline-sm mb-1 font-bold">Como funcionam as notificações?</h4>
          <p className="font-body-md text-body-md text-white/80 leading-relaxed">
            O sistema envia alertas automáticos 60, 30 e 15 dias antes do vencimento de qualquer Ata vinculada à secretaria cadastrada.
            Certifique-se de que o e-mail principal é monitorado diariamente pelos responsáveis.
          </p>
        </div>
      </div>

      {/* Modal: Adicionar/Editar Contato */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[3px] animate-fade-in">
          <div className="bg-white w-full max-w-2xl rounded-[2px] border border-outline-variant/30 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-fade-in-up">
            {/* Modal Header */}
            <div className="p-6 border-b border-outline-variant/20 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-headline-md text-headline-md text-primary font-bold">
                  {currentSecretaria ? "Editar Contato da Secretaria" : "Cadastro de Contato"}
                </h3>
                <p className="text-body-sm text-outline mt-1 font-medium">
                  Preencha os dados da secretaria para envio de notificações automáticas.
                </p>
              </div>
              <button
                onClick={closeModal}
                className="p-1.5 hover:bg-slate-200/60 rounded-full transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <form onSubmit={handleSave} className="flex flex-col overflow-hidden">
              <div className="p-6 overflow-y-auto space-y-6 max-h-[60vh]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block font-label-md text-label-md text-primary font-semibold">
                      Secretaria <span className="text-error">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Ex: Secretaria de Saúde"
                      className="w-full h-12 px-4 border border-outline-variant/30 rounded-[2px] bg-slate-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none text-body-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block font-label-md text-label-md text-primary font-semibold">
                      Responsável
                    </label>
                    <input
                      type="text"
                      value={responsavel}
                      onChange={(e) => setResponsavel(e.target.value)}
                      placeholder="Nome completo do responsável"
                      className="w-full h-12 px-4 border border-outline-variant/30 rounded-[2px] bg-slate-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none text-body-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block font-label-md text-label-md text-primary font-semibold">
                    E-mail Principal <span className="text-error">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@prefeitura.gov.br"
                    className="w-full h-12 px-4 border border-outline-variant/30 rounded-[2px] bg-slate-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none text-body-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block font-label-md text-label-md text-primary font-semibold">
                    E-mails Secundários
                  </label>
                  <textarea
                    value={emailsSecundarios}
                    onChange={(e) => setEmailsSecundarios(e.target.value)}
                    placeholder="Separe os e-mails por vírgula (ex: aux1@gov.br, aux2@gov.br)"
                    rows={3}
                    className="w-full p-4 border border-outline-variant/30 rounded-[2px] bg-slate-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary transition-all outline-none text-body-sm resize-none"
                  ></textarea>
                  <p className="text-[11px] text-outline font-label-sm">
                    E-mails secundários também recebem cópias das notificações de vigência das atas vinculadas.
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-[2px] border border-outline-variant/35 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[#b46d00] text-[26px]">notification_important</span>
                    <div>
                      <p className="font-label-md text-label-md text-primary font-bold">Receber Alertas Críticos</p>
                      <p className="text-body-sm text-outline font-medium">Alertas imediatos para Atas com menos de 15 dias.</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!alertasCriticos}
                      onChange={(e) => setAlertasCriticos(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#001736]"></div>
                  </label>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-outline-variant/20 bg-slate-50 flex justify-end gap-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2.5 border border-outline-variant/40 text-outline hover:bg-slate-200/60 transition-all font-body-sm text-body-sm font-semibold rounded-[2px] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-6 py-2.5 bg-[#001736] text-white hover:bg-[#001736]/90 border border-[#001736]/20 font-body-sm text-body-sm font-bold rounded-[2px] shadow-md transition-all active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                >
                  {isPending ? "Salvando..." : "Salvar Contato"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      <div
        className={`fixed bottom-8 right-8 z-50 transform transition-all duration-300 pointer-events-none ${
          toast.show ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0"
        }`}
      >
        <div className="bg-[#001736] text-white px-6 py-4 rounded-[2px] border border-[#001736]/30 shadow-2xl flex items-center gap-3">
          <span className="material-symbols-outlined text-[20px] text-[#ffb95f]">check_circle</span>
          <span className="font-label-md text-label-md font-bold">{toast.message}</span>
        </div>
      </div>
    </div>
  );
}
