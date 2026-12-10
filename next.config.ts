import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/connexion", destination: "/login", permanent: false },
      { source: "/inscription", destination: "/signup", permanent: false },
      { source: "/register", destination: "/signup", permanent: false },
      { source: "/espace", destination: "/app", permanent: false },
      { source: "/mon-espace", destination: "/app", permanent: false },
      { source: "/bibliotheque", destination: "/app#bibliotheque", permanent: false },
      { source: "/mentions-legales", destination: "/mention", permanent: false },
      { source: "/mentions", destination: "/mention", permanent: false },
      { source: "/confidentialite", destination: "/conf", permanent: false },
      { source: "/rgpd", destination: "/conf", permanent: false },
      { source: "/cgv", destination: "/CGU", permanent: false },
      { source: "/tarifs", destination: "/pricing", permanent: false },
      { source: "/entreprise", destination: "/contact#entreprise", permanent: false },
    ];
  },
};

export default nextConfig;
