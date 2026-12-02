import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// E-mail que recebe o aviso de novas mensagens do formulário de contato.
// Pode ser trocado pela variável de ambiente CONTACT_EMAIL_TO, sem editar o código.
const CONTACT_EMAIL_TO = process.env.CONTACT_EMAIL_TO || 'vetterluxury@vetterluxury.com.br';

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function POST(request: Request) {
  let body: { nome?: string; email?: string; telefone?: string; mensagem?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 });
  }

  const nome = String(body.nome ?? '').trim().slice(0, 120);
  const email = String(body.email ?? '').trim().slice(0, 160);
  const telefone = String(body.telefone ?? '').trim().slice(0, 40);
  const mensagem = String(body.mensagem ?? '').trim().slice(0, 4000);

  if (!nome || !email || !mensagem) {
    return NextResponse.json({ error: 'Preencha nome, e-mail e mensagem.' }, { status: 400 });
  }

  // 1) Salva a mensagem na tabela contact_messages (qualquer visitante pode enviar;
  //    só o administrador consegue ler, em /admin/mensagens).
  const supabase = await createClient();
  const { error: dbError } = await supabase
    .from('contact_messages')
    .insert({ nome, email, telefone: telefone || null, mensagem });

  if (dbError) {
    console.error('Erro ao salvar mensagem de contato:', dbError.message);
    return NextResponse.json({ error: 'Não foi possível salvar a mensagem.' }, { status: 500 });
  }

  // 2) Tenta avisar por e-mail (se RESEND_API_KEY estiver configurada).
  // Se falhar ou não estiver configurada, a mensagem já está salva mesmo assim.
  if (process.env.RESEND_API_KEY) {
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Vetter Luxury <onboarding@resend.dev>',
          to: [CONTACT_EMAIL_TO],
          reply_to: email,
          subject: `Nova mensagem de ${nome} — Site Vetter Luxury`,
          html: `
            <div style="font-family: sans-serif; color: #2E2E2E;">
              <h2 style="color: #6A1E32;">Nova mensagem pelo site</h2>
              <p><strong>Nome:</strong> ${escapeHtml(nome)}</p>
              <p><strong>E-mail:</strong> ${escapeHtml(email)}</p>
              <p><strong>Telefone:</strong> ${telefone ? escapeHtml(telefone) : 'não informado'}</p>
              <p><strong>Mensagem:</strong></p>
              <p style="white-space: pre-wrap;">${escapeHtml(mensagem)}</p>
            </div>
          `,
        }),
      });
    } catch {
      // Falha no envio de e-mail não impede a resposta de sucesso:
      // a mensagem já está salva e visível em /admin/mensagens.
    }
  }

  return NextResponse.json({ success: true });
}
