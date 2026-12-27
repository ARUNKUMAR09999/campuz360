import Link from 'next/link';
import { Logo } from '@campuz360/ui';
import { HandbookNav } from '../../components/HandbookNav';
import './handbook.css';

export default function HandbookLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg">
      <header className="border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-extrabold">
            <Logo size={28} />
            Campuz360
          </Link>
          <span className="text-mut">/</span>
          <Link href="/handbook" className="font-semibold text-blue">
            Handbook
          </Link>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[240px_1fr]">
        <div className="order-2 lg:order-1">
          <HandbookNav />
        </div>
        <div className="order-1 lg:order-2">{children}</div>
      </div>
    </div>
  );
}
