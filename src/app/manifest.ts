import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mascota al Día",
    short_name: "Mascota al Día",
    description: "El carné de vacunas de tus mascotas, siempre al día.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f7fa",
    theme_color: "#116cb3",
    icons: [{ src: "/icono.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
