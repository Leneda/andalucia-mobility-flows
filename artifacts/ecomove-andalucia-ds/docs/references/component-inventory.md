# Component Inventory

Extracted from existing workspace app `artifacts/movilidad-andalucia` (EcoMove Andalucía).

| Family | Reference File | Dependencies / Blockers | Importance Evidence | Chunk | Status |
| --- | --- | --- | --- | --- | --- |
| Card | `docs/references/components/card.md` | `cn` (`src/lib/utils.tsx`) | Imported by 2 consumer files (`pages/dashboard.tsx`, `pages/not-found.tsx`) | 1 (Pilot) | implemented |
| Slider | `docs/references/components/slider.md` | `@radix-ui/react-slider`, `cn` | Imported by `pages/dashboard.tsx` (Top N and high-dependency threshold controls) | 1 (Pilot) | implemented |
| Skeleton | `docs/references/components/skeleton.md` | `cn` | Imported by `pages/dashboard.tsx` (loading states across KPIs, map, charts, table) | 1 (Pilot) | implemented |
| Tooltip | `docs/references/components/tooltip.md` | `@radix-ui/react-tooltip`, `cn` | Imported by `App.tsx` (`TooltipProvider`) | 1 (Pilot) | implemented |
| Toast | `docs/references/components/toast.md` | `@radix-ui/react-toast`, `lucide-react`, `class-variance-authority`, `hooks/use-toast.tsx` | Imported by `App.tsx` (`Toaster`) | 1 (Pilot) | implemented |
