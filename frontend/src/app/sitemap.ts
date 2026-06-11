import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return [
    { url: base, lastModified: new Date(), changeFrequency: "hourly", priority: 1 },
    { url: `${base}/ranking`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/transparencia`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/nova-denuncia`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/login`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/registro`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];
}
