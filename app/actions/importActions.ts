"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

interface ImportArpRow {
  numero: string;
  ano: string;
  fornecedor: string;
  dataPublicacao?: string | null;
  dataAssinatura?: string | null;
  inicioVigencia: string;
  finalVigencia: string;
  possuiAnexo?: boolean | string;
  modalidade?: string | null;
  numeroLicitacao?: string | null;
  anoLicitacao?: string | null;
  objeto: string;
}

function parseDate(val: string | number | Date | null | undefined): Date | null {
  if (!val) return null;
  
  // Try standard format or ISO parsing
  const d = new Date(val);
  if (!isNaN(d.getTime()) && String(val).includes("-")) {
    return d;
  }
  
  // Try DD/MM/YYYY parsing
  if (typeof val === "string") {
    const clean = val.trim();
    const parts = clean.split("/");
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      
      // Basic range validation
      if (day >= 1 && day <= 31 && month >= 0 && month <= 11 && year >= 1900 && year <= 2100) {
        const parsed = new Date(year, month, day);
        if (!isNaN(parsed.getTime())) return parsed;
      }
    }
  }
  
  // Fallback direct Date parse for other formats (like MM-DD-YYYY or long text)
  const fallbackDate = new Date(val);
  if (!isNaN(fallbackDate.getTime())) return fallbackDate;

  return null;
}

export async function importArps(data: ImportArpRow[]) {
  try {
    const validItems: {
      numero: string;
      ano: string;
      fornecedor: string;
      dataPublicacao: Date | null;
      dataAssinatura: Date | null;
      inicioVigencia: Date;
      finalVigencia: Date;
      possuiAnexo: boolean;
      modalidade: string | null;
      numeroLicitacao: string | null;
      anoLicitacao: string | null;
      objeto: string;
      renovacao: boolean;
      novoProcesso: boolean;
    }[] = [];

    const errors: Array<{
      line: number;
      error: string;
      numero?: string;
      fornecedor?: string;
    }> = [];

    data.forEach((row, index) => {
      // Spreadsheet row numbers start at 2 (row index 0 in data is row 2 in spreadsheet)
      const lineNum = index + 2;
      const rowErrors: string[] = [];

      if (!row.numero) rowErrors.push("Número da ata ausente");
      if (!row.ano) rowErrors.push("Ano da ata ausente");
      if (!row.fornecedor) rowErrors.push("Fornecedor ausente");
      if (!row.objeto) rowErrors.push("Objeto da licitação ausente");

      const inicio = parseDate(row.inicioVigencia);
      const fim = parseDate(row.finalVigencia);

      if (!row.inicioVigencia) {
        rowErrors.push("Início de vigência ausente");
      } else if (!inicio) {
        rowErrors.push(`Data Início inválida (${row.inicioVigencia})`);
      }

      if (!row.finalVigencia) {
        rowErrors.push("Fim de vigência ausente");
      } else if (!fim) {
        rowErrors.push(`Data Fim inválida (${row.finalVigencia})`);
      }

      const pub = parseDate(row.dataPublicacao);
      const ass = parseDate(row.dataAssinatura);

      if (row.dataPublicacao && !pub) {
        rowErrors.push(`Data Publicação inválida (${row.dataPublicacao})`);
      }
      if (row.dataAssinatura && !ass) {
        rowErrors.push(`Data Assinatura inválida (${row.dataAssinatura})`);
      }

      if (rowErrors.length > 0) {
        errors.push({
          line: lineNum,
          error: rowErrors.join(", "),
          numero: row.numero || undefined,
          fornecedor: row.fornecedor || undefined,
        });
        return;
      }

      let possuiAn = false;
      if (row.possuiAnexo) {
        if (typeof row.possuiAnexo === "boolean") {
          possuiAn = row.possuiAnexo;
        } else {
          const lower = String(row.possuiAnexo).toLowerCase().trim();
          possuiAn = lower === "sim" || lower === "true" || lower === "yes" || lower === "1" || lower === "x";
        }
      }

      validItems.push({
        numero: String(row.numero).trim(),
        ano: String(row.ano).trim(),
        fornecedor: String(row.fornecedor).trim(),
        dataPublicacao: pub,
        dataAssinatura: ass,
        inicioVigencia: inicio!,
        finalVigencia: fim!,
        possuiAnexo: possuiAn,
        modalidade: row.modalidade ? String(row.modalidade).trim() : null,
        numeroLicitacao: row.numeroLicitacao ? String(row.numeroLicitacao).trim() : null,
        anoLicitacao: row.anoLicitacao ? String(row.anoLicitacao).trim() : null,
        objeto: String(row.objeto).trim(),
        renovacao: false,
        novoProcesso: false,
      });
    });

    let importedCount = 0;

    // Chunk size of 50 prevents exceeding SQLite parameter limit (999 variables per query)
    // 50 records * ~13 parameters = ~650 variables
    if (validItems.length > 0) {
      const chunkSize = 50;
      for (let i = 0; i < validItems.length; i += chunkSize) {
        const chunk = validItems.slice(i, i + chunkSize);
        const result = await prisma.arp.createMany({
          data: chunk,
        });
        importedCount += result.count;
      }
    }

    try {
      revalidatePath("/atas");
    } catch {
      console.warn("revalidatePath skipped (outside Next.js context)");
    }
    return {
      success: true,
      count: importedCount,
      errors: errors,
    };
  } catch (error: unknown) {
    console.error("Erro ao importar ARPs:", error);
    const message = error instanceof Error ? error.message : "Erro interno na importação dos dados.";
    return { success: false, error: message };
  }
}
