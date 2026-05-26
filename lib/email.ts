import nodemailer from 'nodemailer';

export async function enviarAlerta(emails: string[], assunto: string, mensagem: string) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587'),
    auth: {
      user: process.env.SMTP_USER || 'test',
      pass: process.env.SMTP_PASS || 'pass',
    },
  });

  try {
    console.log(`[SISTEMA DE ALERTA] Disparando e-mail para: ${emails.join(', ')}`);
    console.log(`[ASSUNTO] ${assunto}`);
    
    // Em produção real, você descomentaria a linha abaixo:
    // await transporter.sendMail({
    //   from: '"Sistema de Monitoramento ARP" <noreply@municipio.gov.br>',
    //   to: emails.join(', '),
    //   subject: assunto,
    //   text: mensagem,
    // });
    
    return true;
  } catch (err) {
    console.error("Falha ao enviar e-mail:", err);
    return false;
  }
}
