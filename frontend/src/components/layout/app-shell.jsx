"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

const HIDE_CHROME_PREFIXES = ["/store", "/admin"];
const HIDE_FOOTER_PREFIXES = ["/dashboard"];

export default function AppShell({ children }) {
  const pathname = usePathname();
  const hideChrome = HIDE_CHROME_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const hideFooter = HIDE_FOOTER_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (hideChrome) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      {!hideFooter && <Footer />}
    </>
  );
}
