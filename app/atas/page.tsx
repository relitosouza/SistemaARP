import { prisma } from "@/lib/db";
import AtasClient from "./AtasClient";
import { Suspense } from "react";

export default async function AtasPage() {
  const atas = await prisma.arp.findMany({
    orderBy: { createdAt: "desc" },
  });

  // Serialize date fields to avoid Server-to-Client serialization issues
  const serializedAtas = atas.map((ata) => ({
    ...ata,
    inicioVigencia: ata.inicioVigencia.toISOString(),
    finalVigencia: ata.finalVigencia.toISOString(),
    createdAt: ata.createdAt.toISOString(),
    updatedAt: ata.updatedAt.toISOString(),
  }));

  return (
    <Suspense fallback={<div className="text-center py-10 font-body-md text-outline">Carregando atas de registro...</div>}>
      <AtasClient initialAtas={serializedAtas} />
    </Suspense>
  );
}
