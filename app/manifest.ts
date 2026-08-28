import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lernary",
    short_name: "Lernary",
    description:
      "Turn your course documents into an interactive quiz, flashcard deck, and notes infographic.",
    start_url: "/",
    display: "standalone",
    background_color: "#f3efe6",
    theme_color: "#a8482c",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
