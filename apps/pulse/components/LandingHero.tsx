import type { ReactNode } from 'react';
import { Badge } from '@campuz360/ui';

interface LandingHeroProps {
  kicker: string;
  title: string;
  description: string;
  emoji: string;
  aside?: ReactNode;
}

export const LandingHero = ({ kicker, title, description, emoji, aside }: LandingHeroProps) => (
  <section className="relative mb-8 overflow-hidden rounded-[32px] bg-ink px-6 py-8 text-white md:px-8">
    <div
      className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary/25 blur-3xl"
      aria-hidden="true"
    />
    <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(14rem,0.8fr)] lg:items-end">
      <div>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-2xl">
            {emoji}
          </span>
          <Badge className="bg-white/12 text-white">{kicker}</Badge>
        </div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h1>
        <p className="mt-3 max-w-xl text-sm text-white/70">{description}</p>
      </div>
      {aside ? (
        <aside className="rounded-3xl border border-white/10 bg-white/8 p-5 backdrop-blur-sm">{aside}</aside>
      ) : null}
    </div>
  </section>
);
