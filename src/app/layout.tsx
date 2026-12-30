import type { Metadata } from "next";
import "./globals.css";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "ملکیاب | سامانه آگهی املاک",
  description: "خرید، فروش و اجاره ملک در سراسر ایران",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
