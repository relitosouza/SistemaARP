import { prisma } from "@/lib/db";
import ConfiguracoesClient from "./ConfiguracoesClient";

export default async function ConfiguracoesPage() {
  const secretarias = await prisma.secretaria.findMany({
    orderBy: { nome: "asc" }
  });

  // Map database types to expected Component prop type to avoid runtime errors with Date objects
  const formattedSecretarias = secretarias.map(sec => ({
    id: sec.id,
    nome: sec.nome,
    email: sec.email,
    responsavel: sec.responsavel,
    emailsSecundarios: sec.emailsSecundarios,
    alertasCriticos: sec.alertasCriticos,
    ativo: sec.ativo,
  }));

  return <ConfiguracoesClient initialSecretarias={formattedSecretarias} />;
}
