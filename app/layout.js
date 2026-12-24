import "@fontsource/anuphan/400.css";
import "@fontsource/anuphan/500.css";
import "@fontsource/anuphan/600.css";
import "@fontsource/anuphan/700.css";
import "./globals.css";
import { site } from "@/content/site";
import { theme } from "@/content/theme";

export const metadata = { title: site.name, description: site.description };

const vars = `:root{${Object.entries(theme).map(([k, v]) => `--${k}:${v}`).join(";")};--font:'Anuphan',sans-serif}`;

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body>
        <style>{vars}</style>
        {children}
      </body>
    </html>
  );
}
