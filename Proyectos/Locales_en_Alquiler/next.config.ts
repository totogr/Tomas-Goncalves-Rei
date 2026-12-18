import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /*
    "Locales" paso a "propiedades" en la v2. Los links viejos (la guia de la
    demo, el mural) siguen andando.
  */
  redirects() {
    return [
      { source: "/locales", destination: "/propiedades", permanent: false },
      { source: "/locales/:codigo", destination: "/propiedades/:codigo", permanent: false },
    ];
  },
};

export default nextConfig;
