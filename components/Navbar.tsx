"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "ARCHIVE" },
    { href: "/scan", label: "SCAN" },
  ];

  return (
    <nav className="border-b border-black bg-white">
      <div className="px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo/Title */}
          <Link href="/" className="hover:opacity-60 transition-opacity">
            <span className="text-xs opacity-60 font-mono">(TYPE)</span>
            <div className="mt-1 font-sans font-light text-sm tracking-tight">Identity Market</div>
            <span className="text-[10px] opacity-40 font-mono">[PUBLIC LEAK]</span>
          </Link>

          {/* Navigation */}
          <div className="flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs tracking-widest transition-opacity font-mono ${
                  pathname === link.href
                    ? "opacity-100 border-b border-black"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <div className="w-2 h-2 bg-federal-blue rounded-full animate-pulse"></div>
            <span className="opacity-60">LIVE</span>
          </div>
        </div>
      </div>
    </nav>
  );
}

