import { ToastAction } from '../../components/ui/toast';
import { Toaster } from '../../components/ui/toaster';
import { useToast } from '../../hooks/use-toast';
import { Row } from '../parts';

export function ToastDemo() {
  const { toast } = useToast();

  return (
    <Row label="Default & destructive toasts">
      <button
        type="button"
        onClick={() =>
          toast({
            title: 'Datos actualizados',
            description: 'Se han recargado los flujos de Sevilla (laborable).',
          })
        }
        className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
      >
        Show default toast
      </button>
      <button
        type="button"
        onClick={() =>
          toast({
            variant: 'destructive',
            title: 'Error de conexión',
            description: 'No se pudo consultar el servicio de movilidad.',
            action: <ToastAction altText="Reintentar">Reintentar</ToastAction>,
          })
        }
        className="inline-flex h-9 items-center rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground hover:opacity-90"
      >
        Show destructive toast
      </button>
      <Toaster />
    </Row>
  );
}
