"use client";

import { useState, useRef, useTransition } from "react";
import { importArps } from "@/app/actions/importActions";
import Link from "next/link";

interface ParsedArp {
  numero: string;
  ano: string;
  fornecedor: string;
  dataPublicacao: string | null;
  dataAssinatura: string | null;
  inicioVigencia: string;
  finalVigencia: string;
  possuiAnexo: string | boolean;
  modalidade: string | null;
  numeroLicitacao: string | null;
  anoLicitacao: string | null;
  objeto: string;
}

export default function ImportArpForm() {
  const [activeTab, setActiveTab] = useState<"paste" | "upload">("paste");
  const [pastedText, setPastedText] = useState("");
  const [parsedData, setParsedData] = useState<ParsedArp[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [generalError, setGeneralError] = useState<string | null>(null);
  
  const [isPending, startTransition] = useTransition();
  const [importResult, setImportResult] = useState<{
    success: boolean;
    message: string;
    errors?: Array<{ line: number; error: string; numero?: string; fornecedor?: string }>;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function normalizeHeader(str: string): string {
    return str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]/g, "");
  }

  function parseData(text: string, separator: string) {
    setGeneralError(null);
    setImportResult(null);

    const rows = text
      .split(/\r?\n/)
      .map((row) => row.trim())
      .filter((row) => row.length > 0);

    if (rows.length < 2) {
      setParsedData([]);
      setValidationErrors([]);
      setGeneralError("A planilha deve conter pelo menos uma linha de cabeçalhos e uma linha de dados.");
      return;
    }

    const headers = rows[0].split(separator).map((h) => normalizeHeader(h));
    
    // Header Column mapping indices
    const colMap: Record<string, number> = {};
    headers.forEach((h, idx) => {
      if (h.includes("numeroata") || h.includes("numata") || (h.includes("numero") && !h.includes("licitacao"))) {
        colMap["numero"] = idx;
      } else if (h.includes("anoata") || (h.includes("ano") && !h.includes("licitacao"))) {
        colMap["ano"] = idx;
      } else if (h.includes("fornecedor") || h.includes("empresa") || h.includes("razaosocial")) {
        colMap["fornecedor"] = idx;
      } else if (h.includes("publicacao")) {
        colMap["dataPublicacao"] = idx;
      } else if (h.includes("assinatura")) {
        colMap["dataAssinatura"] = idx;
      } else if (h.includes("inicio") || h.includes("vigenciainicio") || h.includes("datainicio")) {
        colMap["inicioVigencia"] = idx;
      } else if (h.includes("fim") || h.includes("vigenciafim") || h.includes("datafim") || h.includes("final")) {
        colMap["finalVigencia"] = idx;
      } else if (h.includes("anexo")) {
        colMap["possuiAnexo"] = idx;
      } else if (h.includes("modalidade")) {
        colMap["modalidade"] = idx;
      } else if (h.includes("licitacao") && h.includes("numero")) {
        colMap["numeroLicitacao"] = idx;
      } else if (h.includes("licitacao") && h.includes("ano")) {
        colMap["anoLicitacao"] = idx;
      } else if (h.includes("objeto") || h.includes("objetodalicitacao") || h.includes("descricaodoobjeto")) {
        colMap["objeto"] = idx;
      }
    });

    const missing: string[] = [];
    if (colMap["numero"] === undefined) missing.push("Número Ata");
    if (colMap["ano"] === undefined) missing.push("Ano Ata");
    if (colMap["fornecedor"] === undefined) missing.push("Fornecedor");
    if (colMap["inicioVigencia"] === undefined) missing.push("Início de Vigência");
    if (colMap["finalVigencia"] === undefined) missing.push("Fim de Vigência");
    if (colMap["objeto"] === undefined) missing.push("Objeto");

    if (missing.length > 0) {
      setParsedData([]);
      setValidationErrors([]);
      setGeneralError(
        `Os seguintes cabeçalhos obrigatórios não foram encontrados: ${missing.join(
          ", "
        )}. Verifique a primeira linha da planilha.`
      );
      return;
    }

    const items: ParsedArp[] = [];
    const errors: string[] = [];

    for (let i = 1; i < rows.length; i++) {
      const cols = rows[i].split(separator);
      if (cols.length === 1 && cols[0] === "") continue;

      // Fill values or empty strings
      const item: ParsedArp = {
        numero: cols[colMap["numero"]] || "",
        ano: cols[colMap["ano"]] || "",
        fornecedor: cols[colMap["fornecedor"]] || "",
        dataPublicacao: colMap["dataPublicacao"] !== undefined ? cols[colMap["dataPublicacao"]] || null : null,
        dataAssinatura: colMap["dataAssinatura"] !== undefined ? cols[colMap["dataAssinatura"]] || null : null,
        inicioVigencia: cols[colMap["inicioVigencia"]] || "",
        finalVigencia: cols[colMap["finalVigencia"]] || "",
        possuiAnexo: colMap["possuiAnexo"] !== undefined ? cols[colMap["possuiAnexo"]] || "Não" : "Não",
        modalidade: colMap["modalidade"] !== undefined ? cols[colMap["modalidade"]] || null : null,
        numeroLicitacao: colMap["numeroLicitacao"] !== undefined ? cols[colMap["numeroLicitacao"]] || null : null,
        anoLicitacao: colMap["anoLicitacao"] !== undefined ? cols[colMap["anoLicitacao"]] || null : null,
        objeto: cols[colMap["objeto"]] || "",
      };

      // Row Validation
      const rowNum = i + 1;
      const rowErrors: string[] = [];

      if (!item.numero) rowErrors.push("Número ausente");
      if (!item.ano) rowErrors.push("Ano ausente");
      if (!item.fornecedor) rowErrors.push("Fornecedor ausente");
      if (!item.objeto) rowErrors.push("Objeto ausente");
      if (!item.inicioVigencia) rowErrors.push("Início de Vigência ausente");
      if (!item.finalVigencia) rowErrors.push("Fim de Vigência ausente");

      // Verify date patterns
      if (item.inicioVigencia && !isValidDate(item.inicioVigencia)) {
        rowErrors.push(`Data Início inválida (${item.inicioVigencia}). Use DD/MM/AAAA ou AAAA-MM-DD.`);
      }
      if (item.finalVigencia && !isValidDate(item.finalVigencia)) {
        rowErrors.push(`Data Fim inválida (${item.finalVigencia}). Use DD/MM/AAAA ou AAAA-MM-DD.`);
      }

      if (rowErrors.length > 0) {
        errors.push(`Linha ${rowNum}: ${rowErrors.join(", ")}`);
      }

      items.push(item);
    }

    setParsedData(items);
    setValidationErrors(errors);
  }

  function isValidDate(dateStr: string): boolean {
    const clean = dateStr.trim();
    if (clean.includes("-")) {
      const d = new Date(clean);
      return !isNaN(d.getTime());
    }
    const parts = clean.split("/");
    if (parts.length === 3) {
      const d = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10) - 1;
      const y = parseInt(parts[2], 10);
      const testDate = new Date(y, m, d);
      return !isNaN(testDate.getTime()) && testDate.getDate() === d && testDate.getMonth() === m;
    }
    return false;
  }

  function handlePasteChange(text: string) {
    setPastedText(text);
    if (text.trim() === "") {
      setParsedData([]);
      setValidationErrors([]);
      setGeneralError(null);
      return;
    }
    // Excel copy-paste uses tabs (\t)
    parseData(text, "\t");
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      // CSV can use commas, semicolons or tabs. Semicolon is standard for Brazilian Excel exports.
      let separator = ",";
      if (text.includes(";")) {
        separator = ";";
      } else if (text.includes("\t")) {
        separator = "\t";
      }
      parseData(text, separator);
    };
    reader.readAsText(file, "UTF-8");
  }

  function handleImport() {
    if (parsedData.length === 0) return;

    startTransition(async () => {
      const res = await importArps(parsedData);
      if (res.success) {
        let msg = `${res.count} atas de registro de preços importadas com sucesso!`;
        if (res.errors && res.errors.length > 0) {
          msg = `${res.count} atas importadas com sucesso. ${res.errors.length} linhas com erros foram ignoradas.`;
        }
        setImportResult({
          success: true,
          message: msg,
          errors: res.errors,
        });
        setParsedData([]);
        setPastedText("");
        if (fileInputRef.current) fileInputRef.current.value = "";
      } else {
        setImportResult({
          success: false,
          message: res.error || "Houve uma falha ao registrar as atas no banco de dados.",
        });
      }
    });
  }

  return (
    <div className="p-8 space-y-6">
      {/* Import Type Tabs */}
      <div className="flex border-b border-outline-variant/50">
        <button
          type="button"
          onClick={() => {
            setActiveTab("paste");
            setParsedData([]);
            setValidationErrors([]);
            setGeneralError(null);
            setImportResult(null);
          }}
          className={`px-6 py-3 font-label-md text-label-md transition-all border-b-2 -mb-[2px] ${
            activeTab === "paste"
              ? "border-[#001736] text-[#001736] font-bold"
              : "border-transparent text-outline hover:text-primary"
          }`}
        >
          Copiar e Colar (Excel)
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab("upload");
            setParsedData([]);
            setValidationErrors([]);
            setGeneralError(null);
            setImportResult(null);
          }}
          className={`px-6 py-3 font-label-md text-label-md transition-all border-b-2 -mb-[2px] ${
            activeTab === "upload"
              ? "border-[#001736] text-[#001736] font-bold"
              : "border-transparent text-outline hover:text-primary"
          }`}
        >
          Enviar Arquivo CSV
        </button>
      </div>

      {importResult && (
        <div
          className={`p-4 rounded-[2px] border ${
            importResult.success
              ? importResult.errors && importResult.errors.length > 0
                ? "bg-amber-50 border-amber-200 text-amber-800"
                : "bg-blue-50 border-blue-200 text-blue-700"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          <div className="flex gap-2 items-center">
            <span className="material-symbols-outlined text-[20px]">
              {importResult.success
                ? importResult.errors && importResult.errors.length > 0
                  ? "warning"
                  : "check_circle"
                : "error"}
            </span>
            <p className="font-label-md text-label-md font-bold">{importResult.message}</p>
          </div>

          {importResult.errors && importResult.errors.length > 0 && (
            <div className="mt-3 text-body-sm font-medium space-y-1">
              <p className="font-bold text-amber-900">Detalhes das linhas que foram ignoradas devido a erros:</p>
              <ul className="list-disc pl-5 max-h-[150px] overflow-y-auto scrollbar-thin text-[12px] text-amber-800 space-y-0.5">
                {importResult.errors.map((err, idx) => (
                  <li key={idx}>
                    <strong>Linha {err.line}</strong>
                    {err.numero && ` (Ata: ${err.numero})`}: {err.error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {importResult.success && (
            <div className="mt-3">
              <Link
                href="/atas"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#001736] text-white font-label-sm text-label-sm rounded-[2px] hover:bg-[#001736]/90 transition-colors"
              >
                Ir para Listagem
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </Link>
            </div>
          )}
        </div>
      )}

      {generalError && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-[2px] flex gap-2 items-start">
          <span className="material-symbols-outlined text-[20px] mt-0.5">error</span>
          <div className="text-body-sm whitespace-pre-line font-medium">{generalError}</div>
        </div>
      )}

      {activeTab === "paste" ? (
        <div className="space-y-2">
          <label className="font-label-md text-label-md text-on-surface block" htmlFor="pasteArea">
            Copie as linhas da planilha (incluindo cabeçalho) e cole abaixo:
          </label>
          <textarea
            id="pasteArea"
            rows={6}
            value={pastedText}
            onChange={(e) => handlePasteChange(e.target.value)}
            className="w-full px-4 py-3 rounded-[2px] border border-outline bg-slate-50 text-on-surface font-body-md text-body-md focus:bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-y min-h-[140px]"
            placeholder={`Exemplo de colagem:\nNúmero Ata\tAno Ata\tFornecedor\tInício de Vigência\tFim de Vigência\tObjeto Da Licitação\n005/2026\t2026\tDistribuidora Alfa\t15/01/2026\t15/01/2027\tAquisição de Insumos Hospitalares`}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="w-full border border-dashed border-outline-variant/60 rounded-[2px] bg-slate-50 p-8 flex flex-col items-center justify-center text-center group hover:bg-slate-100/50 transition-colors">
            <span className="material-symbols-outlined text-outline text-[40px] mb-3">cloud_upload</span>
            <p className="font-label-md text-label-md text-on-surface font-bold">Selecione o arquivo CSV da sua planilha</p>
            <p className="font-body-sm text-[12px] text-outline mt-1 mb-4">Arquivos delimitados por vírgula (,), ponto e vírgula (;) ou tabulações.</p>
            
            <input
              type="file"
              accept=".csv"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              id="csvFile"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-5 py-2 border border-outline text-[#001736] font-label-sm text-label-sm rounded-[2px] bg-white hover:bg-slate-100 transition-colors font-semibold"
            >
              Escolher Arquivo
            </button>
          </div>
        </div>
      )}

      {/* Row validations detail list */}
      {validationErrors.length > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 text-[#b46d00] rounded-[2px] space-y-2 max-h-[160px] overflow-y-auto scrollbar-thin">
          <div className="flex gap-2 items-center font-bold text-label-md text-amber-800">
            <span className="material-symbols-outlined text-[18px]">warning</span>
            Alertas de Validação ({validationErrors.length})
          </div>
          <p className="text-[12px] font-medium text-amber-700">
            As {validationErrors.length} linhas abaixo contêm erros e serão ignoradas. 
            Você ainda pode realizar a importação das demais linhas válidas.
          </p>
          <ul className="list-disc pl-5 text-[12px] font-medium leading-relaxed text-amber-850">
            {validationErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Data Preview Table */}
      {parsedData.length > 0 && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h4 className="font-label-md text-label-md text-primary font-bold">
              Pré-visualização dos Dados ({parsedData.length} atas detectadas)
            </h4>
            {validationErrors.length === 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-[2px] border border-blue-100">
                <span className="material-symbols-outlined text-[14px]">check</span>
                Validação Concluída
              </span>
            )}
          </div>

          <div className="bg-white rounded-[2px] border border-outline-variant/40 overflow-hidden shadow-sm">
            <div className="overflow-x-auto max-h-[300px]">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-outline-variant/40 text-[11px] uppercase tracking-wider text-outline font-bold">
                    <th className="px-4 py-2.5">N° / Ano</th>
                    <th className="px-4 py-2.5">Fornecedor</th>
                    <th className="px-4 py-2.5">Início Vigência</th>
                    <th className="px-4 py-2.5">Fim Vigência</th>
                    <th className="px-4 py-2.5">Objeto</th>
                    <th className="px-4 py-2.5">Outros Dados Mapeados</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {parsedData.slice(0, 10).map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-2.5 font-bold text-primary whitespace-nowrap">
                        {row.numero}/{row.ano}
                      </td>
                      <td className="px-4 py-2.5 font-semibold max-w-[150px] truncate" title={row.fornecedor}>
                        {row.fornecedor}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {row.inicioVigencia}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {row.finalVigencia}
                      </td>
                      <td className="px-4 py-2.5 max-w-[200px] truncate" title={row.objeto}>
                        {row.objeto}
                      </td>
                      <td className="px-4 py-2.5 text-[11px] text-outline max-w-[180px] truncate">
                        {[
                          row.modalidade ? `Mod: ${row.modalidade}` : "",
                          row.numeroLicitacao ? `Lic: ${row.numeroLicitacao}/${row.anoLicitacao || ""}` : "",
                          row.possuiAnexo === "Sim" || row.possuiAnexo === true ? "C/ Anexo" : "",
                        ]
                          .filter((x) => x !== "")
                          .join(" | ") || "Sem extras"}
                      </td>
                    </tr>
                  ))}
                  {parsedData.length > 10 && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={6} className="px-4 py-3 text-center text-[12px] font-semibold text-outline">
                        E mais {parsedData.length - 10} atas adicionais...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Form Actions */}
      <div className="pt-6 flex flex-col sm:flex-row items-center justify-end gap-4 border-t border-outline-variant/30">
        <Link
          href="/atas"
          className="w-full sm:w-auto text-center px-6 py-2.5 rounded-[2px] border border-outline text-on-surface font-label-md text-label-md hover:bg-slate-50 transition-colors font-medium"
        >
          Cancelar
        </Link>
        <button
          type="button"
          onClick={handleImport}
          disabled={parsedData.length === 0 || validationErrors.length === parsedData.length || isPending}
          className="w-full sm:w-auto px-6 py-2.5 rounded-[2px] bg-[#001736] text-white font-label-md text-label-md hover:bg-[#001736]/90 transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-55 disabled:cursor-not-allowed font-bold"
        >
          <span className="material-symbols-outlined text-[20px]">
            {isPending ? "sync" : "cloud_download"}
          </span>
          {isPending ? "Importando..." : `Importar ${parsedData.length - validationErrors.length} Atas`}
        </button>
      </div>
    </div>
  );
}
