"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createArp(formData: FormData) {
  const numero = formData.get("numero") as string;
  const ano = formData.get("ano") as string;
  const objeto = formData.get("objeto") as string;
  const fornecedor = formData.get("fornecedor") as string;
  const inicioVigencia = new Date(formData.get("inicioVigencia") as string);
  const finalVigencia = new Date(formData.get("finalVigencia") as string);
  
  const renovacao = formData.get("renovacao") === "true";
  const situacaoRenovacao = renovacao ? formData.get("situacaoRenovacao") as string : null;
  
  let novoProcesso = false;
  let numeroPA = null;
  let justificativaProcesso = null;

  if (!renovacao) {
    novoProcesso = formData.get("novoProcesso") === "true";
    if (novoProcesso) {
      numeroPA = formData.get("numeroPA") as string;
    } else {
      justificativaProcesso = formData.get("justificativaProcesso") as string;
    }
  }

  await prisma.arp.create({
    data: {
      numero,
      ano,
      objeto,
      fornecedor,
      inicioVigencia,
      finalVigencia,
      renovacao,
      situacaoRenovacao,
      novoProcesso,
      numeroPA,
      justificativaProcesso,
    },
  });

  revalidatePath("/atas");
  redirect("/atas");
}
