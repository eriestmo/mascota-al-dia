import { NextResponse, type NextRequest } from "next/server";
import { servidor } from "@/lib/supabase";

// Enlace del correo de confirmación: canjea el código por la sesión. Destinos fijos (sin open redirect).
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const ir = (ruta: string) => NextResponse.redirect(new URL(ruta, request.url));
  if (!code) return ir("/login?error=confirmacion");
  const supabase = await servidor();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return ir(error ? "/login?error=confirmacion" : "/");
}
