"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function addSecretaria(formData: FormData) {
  const nome = formData.get("nome") as string;
  const email = formData.get("email") as string;
  const responsavel = formData.get("responsavel") as string || null;
  const emailsSecundarios = formData.get("emailsSecundarios") as string || null;
  const alertasCriticos = formData.get("alertasCriticos") === "true" || formData.get("alertasCriticos") === "on";

  if (!nome || !email) return null;

  const newSec = await prisma.secretaria.create({
    data: {
      nome,
      email,
      responsavel,
      emailsSecundarios,
      alertasCriticos,
      ativo: true,
    },
  });

  revalidatePath("/configuracoes");
  return {
    id: newSec.id,
    nome: newSec.nome,
    email: newSec.email,
    responsavel: newSec.responsavel,
    emailsSecundarios: newSec.emailsSecundarios,
    alertasCriticos: newSec.alertasCriticos,
    ativo: newSec.ativo,
  };
}

export async function updateSecretaria(id: string, formData: FormData) {
  const nome = formData.get("nome") as string;
  const email = formData.get("email") as string;
  const responsavel = formData.get("responsavel") as string || null;
  const emailsSecundarios = formData.get("emailsSecundarios") as string || null;
  const alertasCriticos = formData.get("alertasCriticos") === "true" || formData.get("alertasCriticos") === "on";

  if (!nome || !email) return;

  await prisma.secretaria.update({
    where: { id },
    data: {
      nome,
      email,
      responsavel,
      emailsSecundarios,
      alertasCriticos,
    },
  });

  revalidatePath("/configuracoes");
}

export async function toggleSecretaria(id: string, ativo: boolean) {
  await prisma.secretaria.update({
    where: { id },
    data: { ativo },
  });
  revalidatePath("/configuracoes");
}

export async function deleteSecretaria(id: string) {
  await prisma.secretaria.delete({
    where: { id },
  });
  revalidatePath("/configuracoes");
}
