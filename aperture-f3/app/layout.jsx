import "./globals.css";

export const metadata = {
  title: "APERTURE f/3 — Photography Archive",
  description: "An independent photography archive. A collection of moments, frozen in time.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
