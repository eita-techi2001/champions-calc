import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ポケモン一括ダメージ計算",
  description: "対戦相手リストにまとめてダメージ計算。攻撃・耐久ラインもひと目で確認できます。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
