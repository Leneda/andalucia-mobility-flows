import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { Slider } from '../components/ui/slider';
import { Toaster } from '../components/ui/toaster';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../components/ui/tooltip';
import { useToast } from '../hooks/use-toast';

const CORE_SWATCHES = [
  { name: 'Primary', detail: 'Civic Cobalt', className: 'bg-primary' },
  { name: 'Secondary', detail: 'Warm Stone', className: 'bg-secondary border' },
  { name: 'Accent', detail: 'Soft Ochre', className: 'bg-accent border' },
] as const;

const SUPPORTING_SWATCHES = [
  { name: 'Background', className: 'border bg-background' },
  { name: 'Foreground', className: 'bg-foreground' },
  { name: 'Muted', className: 'bg-muted border' },
  { name: 'Destructive', className: 'bg-destructive' },
  { name: 'Border', className: 'bg-border' },
] as const;

const CHART_SWATCHES = [
  { name: 'Chart 1 · Workday', className: 'bg-chart-1' },
  { name: 'Chart 2 · Holiday', className: 'bg-chart-2' },
  { name: 'Chart 3 · High Dep.', className: 'bg-chart-3' },
  { name: 'Chart 4 · Ecotech', className: 'bg-chart-4' },
  { name: 'Chart 5 · Extra', className: 'bg-chart-5' },
] as const;

const TYPE_SCALE = [
  { label: 'Display', sample: 'EcoMove Andalucía', className: 'font-serif text-4xl font-extrabold tracking-tight' },
  { label: 'Heading', sample: 'Municipios con alta dependencia', className: 'font-serif text-2xl font-bold' },
  { label: 'Body', sample: 'Ayudamos a tomar mejores decisiones de transporte.', className: 'font-sans text-base' },
  { label: 'Label', sample: 'Umbral de alta dependencia', className: 'font-sans text-sm font-medium' },
  { label: 'Tabular Mono', sample: '621.212 viajes · -38,8%', className: 'font-mono text-sm tabular-nums' },
] as const;

const SPACING_SCALE = [
  { label: '4', className: 'w-4' },
  { label: '8', className: 'w-8' },
  { label: '12', className: 'w-12' },
  { label: '16', className: 'w-16' },
  { label: '24', className: 'w-24' },
] as const;

function Swatch({
  name,
  detail,
  className,
}: {
  name: string;
  detail?: string;
  className: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className={`h-16 rounded-lg ${className}`} />
      <p className="text-sm font-medium">{name}</p>
      {detail ? <p className="text-xs text-muted-foreground">{detail}</p> : null}
    </div>
  );
}

export function OverviewPage() {
  const [threshold, setThreshold] = useState([40]);
  const { toast } = useToast();

  return (
    <TooltipProvider>
      <div className="space-y-5">
        <section className="rounded-xl border bg-card p-5 text-card-foreground">
          <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Core palette
          </h2>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {CORE_SWATCHES.map((swatch) => (
              <Swatch key={swatch.name} {...swatch} />
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t pt-4 sm:grid-cols-5">
            {CHART_SWATCHES.map((swatch) => (
              <Swatch key={swatch.name} {...swatch} />
            ))}
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-xl border bg-card p-5 text-card-foreground">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Typography
            </h2>
            <div className="mt-4 space-y-3">
              {TYPE_SCALE.map((entry) => (
                <div key={entry.label}>
                  <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    {entry.label}
                  </span>
                  <p className={entry.className}>{entry.sample}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border bg-card p-5 text-card-foreground">
            <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Extracted component pilot (5 of 5)
            </h2>
            <Card className="mt-4">
              <CardHeader className="pb-3">
                <CardTitle className="font-serif text-lg">
                  Alta dependencia de la capital
                </CardTitle>
                <CardDescription>
                  Card, Slider, Tooltip, Skeleton, and Toast themed by tokens.json.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span>Slider · Umbral configurable</span>
                    <span className="font-mono font-semibold text-destructive">
                      {threshold[0]}%
                    </span>
                  </div>
                  <Slider
                    min={15}
                    max={80}
                    step={5}
                    value={threshold}
                    onValueChange={setThreshold}
                    aria-label="Umbral de alta dependencia"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground">
                    Skeleton · Loading state
                  </span>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-wrap items-center gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex h-8 items-center rounded-md border bg-secondary px-3 text-xs font-medium text-secondary-foreground hover:bg-muted"
                    >
                      Tooltip preview
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Hover label styled with primary tokens
                  </TooltipContent>
                </Tooltip>
                <button
                  type="button"
                  onClick={() =>
                    toast({
                      title: 'Umbral actualizado',
                      description: `Clasificando municipios con más del ${threshold[0]}% de viajes a la capital.`,
                    })
                  }
                  className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-90"
                >
                  Trigger Toast
                </button>
              </CardFooter>
            </Card>
          </section>
        </div>
        <Toaster />
      </div>
    </TooltipProvider>
  );
}

export function ColorsPage() {
  return (
    <div className="space-y-8 rounded-xl border bg-card p-6 text-card-foreground">
      <section className="space-y-4">
        <div>
          <h2 className="font-serif text-lg font-bold">Brand colors</h2>
          <p className="text-sm text-muted-foreground">
            Core roles extracted from EcoMove Andalucía for primary emphasis, stone surfaces, and ochre highlights.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {CORE_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-serif text-lg font-bold">Semantic and surface colors</h2>
          <p className="text-sm text-muted-foreground">
            Warm limewash background in light mode, night-navy in dark mode, and almagra red for high dependency alerts.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {SUPPORTING_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-serif text-lg font-bold">Data visualization palette</h2>
          <p className="text-sm text-muted-foreground">
            Five harmonized chart series tokens for workday, holiday, high-dependency, sustainability, and supplementary metrics.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {CHART_SWATCHES.map((swatch) => (
            <Swatch key={swatch.name} {...swatch} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function FontsPage() {
  return (
    <div className="space-y-8 rounded-xl border bg-card p-6 text-card-foreground">
      <section>
        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Font families
        </h2>
        <p className="mt-4 font-serif text-4xl font-extrabold tracking-tight">
          Bricolage Grotesque · Display
        </p>
        <p className="mt-2 font-sans text-base text-muted-foreground">
          IBM Plex Sans for UI and body copy, paired with IBM Plex Mono for tabular numbers.
        </p>
      </section>

      <section className="space-y-4 border-t pt-6">
        <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Type scale
        </h2>
        {TYPE_SCALE.map((entry) => (
          <div key={entry.label} className="grid gap-2 sm:grid-cols-[110px_1fr]">
            <span className="pt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {entry.label}
            </span>
            <p className={entry.className}>{entry.sample}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

export function LayoutPage() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        <h2 className="font-serif text-lg font-bold">Spacing</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          4px base spacing step (0.25rem) multiplied across dense observatory layouts.
        </p>
        <div className="mt-6 space-y-4">
          {SPACING_SCALE.map((space) => (
            <div key={space.label} className="flex items-center gap-4">
              <span className="w-8 font-mono text-xs text-muted-foreground">
                {space.label}
              </span>
              <div className={`h-3 rounded-full bg-primary ${space.className}`} />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border bg-card p-6 text-card-foreground">
        <h2 className="font-serif text-lg font-bold">Radius</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Derived from base radius 0.5rem (8px) for crisp civic cards and controls.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4">
          {[
            { label: 'Small', className: 'rounded-sm' },
            { label: 'Medium', className: 'rounded-md' },
            { label: 'Large', className: 'rounded-lg' },
            { label: 'Extra large', className: 'rounded-xl' },
          ].map((radius) => (
            <div
              key={radius.label}
              className={`flex h-24 items-end border bg-muted p-3 ${radius.className}`}
            >
              <span className="text-xs font-medium">{radius.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
