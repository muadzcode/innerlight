import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Innerlight",
  description: "Your warm daily companion.",
  robots: { index: false, follow: false }, // Personal tool — not for indexing
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
