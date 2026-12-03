import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MantraQuests — มนตราเควส ฝึกสติผ่านบทสวดมนต์",
    short_name: "MantraQuests",
    description:
      "แอปพลิเคชันฝึกพิมพ์และท่องจำบทสวดมนต์ พุทธสุภาษิต พระสูตร พิธีสงฆ์ พร้อมคำอ่านภาษาไทย บาลี และคำแปลทั้งบรรทัด",
    start_url: "/",
    display: "standalone",
    background_color: "#f9f6ef",
    theme_color: "#9c6f18",
    orientation: "portrait-primary",
    lang: "th",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
