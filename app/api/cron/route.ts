import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { enviarAlerta } from '@/lib/email';

export async function GET() {
  const secretarias = await prisma.secretaria.findMany({ where: { ativo: true } });
  
  if (secretarias.length === 0) {
    return NextResponse.json({ message: "Job executado, mas nenhuma secretaria está ativa." });
  }

  const emails = secretarias.map(s => s.email);
  const atas = await prisma.arp.findMany();
  
  const hoje = new Date();
  hoje.setHours(0,0,0,0);

  const resultados: string[] = [];

  for (const ata of atas) {
    const dataInicio = new Date(ata.inicioVigencia);
    const dataFim = new Date(ata.finalVigencia);
    dataInicio.setHours(0,0,0,0);
    dataFim.setHours(0,0,0,0);

    const mesesPassados = (hoje.getFullYear() - dataInicio.getFullYear()) * 12 + (hoje.getMonth() - dataInicio.getMonth());
    const diasRestantes = Math.ceil((dataFim.getTime() - hoje.getTime()) / (1000 * 3600 * 24));

    // O sistema de verificação verifica se deve alertar e grava o histórico
    const checkAndSend = async (tipo: string, assunto: string, msg: string) => {
      const jaEnviou = await prisma.historicoAlerta.findFirst({
        where: { arpId: ata.id, tipoAlerta: tipo },
        orderBy: { dataEnvio: 'desc' }
      });

      if (tipo === 'QUINZENAL_FINAL') {
        if (jaEnviou) {
          const diasUltimoEnvio = Math.ceil((hoje.getTime() - new Date(jaEnviou.dataEnvio).getTime()) / (1000 * 3600 * 24));
          if (diasUltimoEnvio < 15) return false;
        }
      } else {
        if (jaEnviou) return false;
      }

      await enviarAlerta(emails, assunto, msg);
      
      await prisma.historicoAlerta.create({
        data: {
          arpId: ata.id,
          tipoAlerta: tipo,
          destinatarios: emails.join(', '),
        }
      });
      resultados.push(`[${tipo}] ${ata.numero}`);
      return true;
    };

    if (hoje.getTime() === dataInicio.getTime()) {
      await checkAndSend('INICIO', `Início de Vigência - ARP ${ata.numero}`, `A vigência da ARP ${ata.numero} iniciou hoje.`);
    }

    if (mesesPassados === 6) {
      await checkAndSend('6_MESES', `6 Meses de Vigência - ARP ${ata.numero}`, `A ARP ${ata.numero} completou 6 meses de vigência.`);
    }

    if (mesesPassados === 9) {
      await checkAndSend('9_MESES', `9 Meses de Vigência - ARP ${ata.numero}`, `A ARP ${ata.numero} completou 9 meses de vigência.`);
    }

    if (diasRestantes >= 0 && diasRestantes <= 90) {
      await checkAndSend('QUINZENAL_FINAL', `ATENÇÃO: ARP ${ata.numero} Próxima do Vencimento`, `A ARP vencerá em ${diasRestantes} dias.`);
    }
  }

  return NextResponse.json({ success: true, alertasDisparados: resultados.length > 0 ? resultados : "Nenhum novo alerta." });
}
