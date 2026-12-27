import { MODULES } from '@campuz360/contracts';
import { Button, Card } from '@campuz360/ui';

type ModuleTile = (typeof MODULES)[number];

interface HomeModulesProps {
  tiles: readonly ModuleTile[];
}

export const HomeModules = ({ tiles }: HomeModulesProps) => (
  <section id="modules">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">Available modules</h2>
        <p className="mt-1 text-sm text-mut">Open a campus service from the cards below.</p>
      </div>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tiles.map((module) => (
        <Card
          key={module.id}
          accent={module.color}
          className="flex h-full flex-col transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-bg text-2xl">
              {module.emoji}
            </span>
            <h3 className="text-xl font-bold">{module.name}</h3>
          </div>
          <p className="flex-1 text-sm text-mut">{module.description}</p>
          <Button asChild className="mt-5 self-start" size="sm">
            <a href={module.path}>Enter {module.name}</a>
          </Button>
        </Card>
      ))}
    </div>
  </section>
);
