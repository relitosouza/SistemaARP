"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function addSecretaria(formData: FormData) {
  const nome = formData.get("nome") as string;
  const email = formData.get("email") as string;

  if (!nome || !email) return;

  await prisma.secretaria.create({
    data: {
      nome,
      email,
      ativo: true,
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
