import { importArps } from "../../app/actions/importActions";
import { prisma } from "../../lib/db";

async function main() {
  console.log("--- Iniciando teste de importação ---");

  // Clean up any existing test records if they exist
  await prisma.arp.deleteMany({
    where: {
      numero: {
        in: ["1001", "1002", "1003", "1004", "1005"]
      }
    }
  });

  const mockData = [
    {
      numero: "1001",
      ano: "2026",
      fornecedor: "FORNECEDOR VÁLIDO 1",
      dataPublicacao: "15/01/2026",
      dataAssinatura: "15/01/2026",
      inicioVigencia: "15/01/2026",
      finalVigencia: "15/01/2027",
      possuiAnexo: "Sim",
      modalidade: "PREGÃO ELETRÔNICO",
      numeroLicitacao: "123",
      anoLicitacao: "2026",
      objeto: "Aquisição de Material de Consumo"
    },
    {
      numero: "1002",
      ano: "2026",
      fornecedor: "FORNECEDOR INVÁLIDO 2",
      dataPublicacao: "15/01/2026",
      dataAssinatura: "15/01/2026",
      inicioVigencia: "DATA_RUIM",
      finalVigencia: "15/01/2027",
      possuiAnexo: "Não",
      modalidade: "PREGÃO ELETRÔNICO",
      numeroLicitacao: "124",
      anoLicitacao: "2026",
      objeto: "Aquisição de Equipamentos"
    },
    {
      numero: "1003",
      ano: "2026",
      fornecedor: "FORNECEDOR VÁLIDO 3",
      dataPublicacao: "16/01/2026",
      dataAssinatura: "16/01/2026",
      inicioVigencia: "16/01/2026",
      finalVigencia: "16/01/2027",
      possuiAnexo: "Sim",
      modalidade: "PREGÃO ELETRÔNICO",
      numeroLicitacao: "125",
      anoLicitacao: "2026",
      objeto: "Prestação de Serviços de TI"
    },
    {
      numero: "1004",
      ano: "2026",
      fornecedor: "FORNECEDOR INVÁLIDO 4",
      dataPublicacao: "17/01/2026",
      dataAssinatura: "17/01/2026",
      inicioVigencia: "17/01/2026",
      finalVigencia: "17/01/2027",
      possuiAnexo: "Não",
      modalidade: "PREGÃO ELETRÔNICO",
      numeroLicitacao: "126",
      anoLicitacao: "2026",
      objeto: "" // Objeto is required
    },
    {
      numero: "1005",
      ano: "2026",
      fornecedor: "FORNECEDOR VÁLIDO 5",
      dataPublicacao: "18/01/2026",
      dataAssinatura: "18/01/2026",
      inicioVigencia: "18/01/2026",
      finalVigencia: "18/01/2027",
      possuiAnexo: "Não",
      modalidade: "PREGÃO ELETRÔNICO",
      numeroLicitacao: "127",
      anoLicitacao: "2026",
      objeto: "Aquisição de Veículos"
    }
  ];

  const result = await importArps(mockData);
  console.log("Resultado da importação:", JSON.stringify(result, null, 2));

  // Assertions
  if (!result.success) {
    throw new Error("O resultado da importação retornou success: false");
  }
  if (result.count !== 3) {
    throw new Error(`Esperado count 3, mas obteve: ${result.count}`);
  }
  if (!result.errors || result.errors.length !== 2) {
    throw new Error(`Esperado 2 erros, mas obteve: ${result.errors?.length}`);
  }

  const err1 = result.errors[0];
  if (err1.line !== 3 || !err1.error.includes("Data Início inválida")) {
    throw new Error(`Erro na linha 3 inválido ou ausente: ${JSON.stringify(err1)}`);
  }

  const err2 = result.errors[1];
  if (err2.line !== 5 || !err2.error.includes("Objeto da licitação ausente")) {
    throw new Error(`Erro na linha 5 inválido ou ausente: ${JSON.stringify(err2)}`);
  }

  // Verify DB content
  const inDb = await prisma.arp.findMany({
    where: {
      numero: {
        in: ["1001", "1002", "1003", "1004", "1005"]
      }
    }
  });

  console.log(`Registros encontrados no banco: ${inDb.length}`);
  if (inDb.length !== 3) {
    throw new Error(`Esperado 3 registros no banco de dados, mas obteve: ${inDb.length}`);
  }

  // Clean up
  await prisma.arp.deleteMany({
    where: {
      numero: {
        in: ["1001", "1002", "1003", "1004", "1005"]
      }
    }
  });

  console.log("✅ Todos os testes passaram com sucesso!");
}

main()
  .catch((err) => {
    console.error("❌ Teste falhou:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
