export type Recordatorio = {
  correo: string;
  dueno: string;
  mascota: string;
  vacuna: string;
  proxima_dosis: string; // YYYY-MM-DD
  dias: number;
  clinica: string | null;
};

/**
 * Escape &, <, >, ", ' for safe insertion into HTML.
 */
function escapar(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formatea una fecha "YYYY-MM-DD" a "dd/mm/aaaa".
 */
function formatearFecha(iso: string): string {
  const [año, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${año}`;
}

/**
 * Construye asunto, cuerpo HTML y texto plano del correo.
 */
export function armarCorreo(
  r: Recordatorio,
  urlApp: string
): { asunto: string; html: string; texto: string } {
  // Asunto
  let asunto: string;
  if (r.dias <= 0) asunto = `Hoy le toca a ${r.mascota}: ${r.vacuna}`;
  else if (r.dias === 1) asunto = `Mañana le toca a ${r.mascota}: ${r.vacuna}`;
  else asunto = `En ${r.dias} días le toca a ${r.mascota}: ${r.vacuna}`;

  // Saludo
  const nombreDueno = r.dueno.trim();
  const primerNombre = nombreDueno ? nombreDueno.split(/\s+/)[0] : '';
  const saludo = primerNombre ? `¡Hola ${primerNombre}!` : 'Hola';

  // Fecha formateada
  const fecha = formatearFecha(r.proxima_dosis);

  // Texto plano
  let texto = `${saludo}
Te recordamos que ${r.mascota} tiene programada la vacuna "${r.vacuna}" el ${fecha}.`;

  if (r.clinica) {
    texto += `\nTe sugerimos agendar una cita en la clínica ${r.clinica}.`;
  }

  texto += `\n\nVer el carné: ${urlApp}/vacunas`;
  texto += `\n\n¿No querés estos avisos? Desactivalos en Mi cuenta: ${urlApp}/cuenta`;

  // HTML (escape user data)
  const mascotaEsc = escapar(r.mascota);
  const vacunaEsc = escapar(r.vacuna);
  const clinicaEsc = r.clinica ? escapar(r.clinica) : null;
  const saludoHtml = primerNombre ? `¡Hola ${escapar(primerNombre)}!` : 'Hola';

  const cuerpoHtml = `
<div style="max-width:520px;margin:auto;padding:20px;font-family:sans-serif;color:#000;">
  <p>${saludoHtml}</p>
  <p>Te recordamos que <strong>${mascotaEsc}</strong> tiene programada la vacuna "<strong>${vacunaEsc}</strong>" el <strong>${fecha}</strong>.</p>
  ${
    clinicaEsc
      ? `<p>Te sugerimos agendar una cita en la clínica <strong>${clinicaEsc}</strong>.</p>`
      : ''
  }
  <p>
    <a href="${urlApp}/vacunas"
       style="display:inline-block;background:#116cb3;color:#fff;padding:10px 20px;text-decoration:none;border-radius:4px;">
      Ver el carné
    </a>
  </p>
  <hr style="border:none;border-top:1px solid #e0e0e0;margin:20px 0;">
  <p style="font-size:0.9em;color:#555;">
    ¿No querés estos avisos? Desactivalos en Mi cuenta:
    <a href="${urlApp}/cuenta" style="color:#116cb3;">${urlApp}/cuenta</a>
  </p>
</div>`.trim();

  return { asunto, html: cuerpoHtml, texto };
}

/**
 * Envía el correo usando la API de Brevo (Sendinblue).
 */
export async function enviarConBrevo(
  para: { email: string; nombre: string },
  c: { asunto: string; html: string; texto: string }
): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  const remitente = process.env.CORREO_REMITENTE;

  if (!apiKey || !remitente) {
    throw new Error('Faltan BREVO_API_KEY o CORREO_REMITENTE.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'Mascota al Día', email: remitente },
        to: [{ email: para.email, name: para.nombre }],
        subject: c.asunto,
        htmlContent: c.html,
        textContent: c.texto,
      }),
      signal: controller.signal,
    });

    if (!resp.ok) {
      const txt = await resp.text();
      const recorte = txt.length > 200 ? txt.slice(0, 200) + '...' : txt;
      throw new Error(`Brevo ${resp.status}: ${recorte}`);
    }
  } finally {
    clearTimeout(timeout);
  }
}
