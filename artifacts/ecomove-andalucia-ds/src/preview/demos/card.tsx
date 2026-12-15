import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../../components/ui/card';
import { Stack } from '../parts';

export function CardDemo() {
  return (
    <Stack label="KPI & analytical card">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="font-serif">Viajes diarios</CardTitle>
          <CardDescription>
            Corredor metropolitano de Sevilla · día laborable
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="font-mono text-3xl font-bold tabular-nums text-primary">
            621,2 mil
          </p>
          <p className="text-sm text-muted-foreground">
            Dos Hermanas concentra el principal flujo hacia la capital.
          </p>
        </CardContent>
        <CardFooter className="flex justify-end gap-2">
          <button
            type="button"
            className="inline-flex h-9 items-center rounded-md border bg-secondary px-3 text-sm font-medium text-secondary-foreground hover:bg-muted"
          >
            Exportar CSV
          </button>
          <button
            type="button"
            className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Ver detalle
          </button>
        </CardFooter>
      </Card>
    </Stack>
  );
}
