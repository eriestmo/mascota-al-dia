import { createClient } from "@supabase/supabase-js";
import { enviarConBrevo, armarCorreo } from "@/lib/correo";

export const maxDuration = 60;

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET ?? "";

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return new Response("No autorizado", { status: 401 });
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { persistSession: false },
    }
  );

  const { data, error } = await admin.rpc("recordatorios_pendientes");
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const pendientes = Array.isArray(data) ? data.length : 0;
  let enviados = 0;
  let fallidos = 0;

  const urlApp = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : new URL(request.url).origin;

  if (Array.isArray(data)) {
    for (const r of data) {
      // Las cuentas de demostración (@demo.local) no existen: enviarles daña la reputación del remitente.
      if (String(r.correo).endsWith("@demo.local")) continue;
      try {
        await enviarConBrevo(
          { email: r.correo, nombre: r.dueno },
          armarCorreo(r, urlApp)
        );

        const { error: insertError } = await admin
          .from("recordatorios_enviados")
          .insert({ vacuna_id: r.vacuna_id, tipo: r.tipo });

        if (insertError) {
          console.error("no se marcó como enviado", r.vacuna_id, insertError.message);
          fallidos++;
          continue;
        }

        enviados++;
      } catch (e) {
        // Se ve en los registros de Vercel; el lote sigue con los demás.
        console.error("recordatorio fallido", r.vacuna_id, e instanceof Error ? e.message : e);
        fallidos++;
      }
    }
  }

  return Response.json({ pendientes, enviados, fallidos });
}

