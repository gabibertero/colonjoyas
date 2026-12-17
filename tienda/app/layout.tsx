import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-600.css";
import "./style.css";

export const metadata: Metadata = {
  title: "Anillo Marea · Colón Joyas",
  robots: { index: false, follow: false },
  icons: { icon: "/colon.png" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="es-AR"><body>{children}</body></html>;
}
