'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Navbar() {
  const pathname = usePathname();

  const linkClass = (href: string) =>
    `text-sm font-medium transition ${
      pathname === href
        ? 'text-stone-950 underline underline-offset-4'
        : 'text-stone-600 hover:text-stone-950'
    }`;

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-stone-950">
          Story Library
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/" className={linkClass('/')}>
            Library
          </Link>
          <Link href="/account" className={linkClass('/account')}>
            Account
          </Link>
          <Link
            href="/auth"
            className="rounded-lg bg-stone-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-stone-800"
          >
            Sign In
          </Link>
        </nav>
      </div>
    </header>
  );
}
