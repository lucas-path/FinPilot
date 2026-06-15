"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type SiteFrameProps = {
  children: ReactNode;
};

export default function SiteFrame({ children }: SiteFrameProps) {
  const pathname = usePathname();
  const isStudio = pathname.startsWith("/studio");

  if (isStudio) {
    return <>{children}</>;
  }

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Link href="/?intent=home" className="site-brand">
            FinPilot
          </Link>
          <nav className="site-nav" aria-label="Primary">
            <Link href="/?intent=home">Home</Link>
            <Link href="/?intent=investing">Investing</Link>
            <Link href="/?intent=saving">Saving</Link>
            <Link href="/?intent=retirement">Retirement</Link>
            <Link href="/?intent=budgeting">Budgeting</Link>
            <Link href="/?intent=support">Support</Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <p>FinPilot Semantic MVP</p>
      </footer>
    </>
  );
}
