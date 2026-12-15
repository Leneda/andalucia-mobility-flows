import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../components/ui/tooltip';
import { Row } from '../parts';

export function TooltipDemo() {
  return (
    <TooltipProvider>
      <Row label="Tooltip on hover or focus">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="inline-flex h-9 items-center rounded-md border bg-card px-4 text-sm font-medium text-card-foreground hover:bg-muted"
            >
              Hover or focus me
            </button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Exportar datos de movilidad en CSV</p>
          </TooltipContent>
        </Tooltip>
      </Row>
    </TooltipProvider>
  );
}
