import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PaySplit — Salary, automatically organised",
  description: "Manage your salary, wallets, beneficiaries and automated split rules in one place."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}