import { useMemo } from "react";
import {
  useTable,
  tableFeatures,
  rowSortingFeature,
  rowPaginationFeature,
  globalFilteringFeature,
  columnFilteringFeature,
  createSortedRowModel,
  createFilteredRowModel,
  createPaginatedRowModel,
  createColumnHelper,
  sortFns,
  filterFns,
} from "@tanstack/react-table";
import type { MunicipalityMobility } from "@workspace/api-client-react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search, MapPinOff } from "lucide-react";

const features = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns,
  filterFns,
});

const nf = new Intl.NumberFormat("es-ES");
const ch = createColumnHelper<typeof features, MunicipalityMobility>();

function Badge({ m }: { m: MunicipalityMobility }) {
  if (m.isCapital)
    return <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-[#1E4FA8]/12 text-[#1E4FA8] dark:text-[#8db0f0] border border-[#1E4FA8]/25">Capital</span>;
  if (m.isDormitory)
    return <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-[#B3412E]/12 text-[#B3412E] dark:text-[#f0a08f] border border-[#B3412E]/25">Pueblo dormitorio</span>;
  return <span className="inline-flex px-2 py-0.5 rounded text-[11px] font-medium bg-muted text-muted-foreground border border-border">Resto</span>;
}

export function TownsTable({ data }: { data: MunicipalityMobility[] }) {
  const columns = useMemo(
    () => [
      ch.accessor("ineCode", { header: "Código INE", cell: (i) => <span className="tnum text-muted-foreground">{i.getValue()}</span> }),
      ch.accessor("name", { header: "Municipio", cell: (i) => <span className="font-medium">{i.getValue()}</span> }),
      ch.accessor("comarca", { header: "Comarca" }),
      ch.accessor("population", { header: "Población", cell: (i) => <span className="tnum">{nf.format(i.getValue())}</span> }),
      ch.accessor("outboundTrips", { header: "Viajes salientes", cell: (i) => <span className="tnum">{nf.format(i.getValue())}</span> }),
      ch.accessor("tripsToCapital", { header: "A la capital", cell: (i) => <span className="tnum">{nf.format(i.getValue())}</span> }),
      ch.accessor("capitalDependencyPct", {
        header: "Dependencia %",
        cell: (i) => {
          const v = i.getValue();
          return (
            <div className="flex items-center gap-2 min-w-[110px]">
              <div className="h-1.5 w-14 rounded-full bg-muted overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, v)}%`, background: i.row.original.isDormitory ? "#B3412E" : "#1E4FA8" }} />
              </div>
              <span className="tnum">{v.toFixed(1)}%</span>
            </div>
          );
        },
      }),
      ch.accessor("netOutflowRatio", { header: "Ratio salida neta", cell: (i) => <span className="tnum">{i.getValue().toFixed(2)}</span> }),
      ch.accessor("workdayIndex", { header: "Índice laborable", cell: (i) => <span className="tnum">{i.getValue().toFixed(2)}</span> }),
      ch.accessor("isDormitory", { header: "Clasificación", cell: (i) => <Badge m={i.row.original} />, enableGlobalFilter: false }),
    ],
    [],
  );

  const table = useTable({
    features,
    columns,
    data,
    initialState: { pagination: { pageIndex: 0, pageSize: 10 }, sorting: [{ id: "capitalDependencyPct", desc: true }] },
    globalFilterFn: "includesString",
  });

  const filtered = table.getFilteredRowModel().rows.length;
  const { pageIndex, pageSize } = table.state.pagination;
  const rows = table.getRowModel().rows;

  return (
    <div className="space-y-3">
      <div className="relative max-w-xs">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={(table.state.globalFilter as string) ?? ""}
          onChange={(e) => {
            table.setGlobalFilter(e.target.value);
            table.setPageIndex(0);
          }}
          placeholder="Buscar municipio, comarca o código INE"
          className="w-full h-8 pl-8 pr-3 rounded-md border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-ring/40 transition"
        />
      </div>
      <div className="rounded-lg border border-border overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => {
                  const s = h.column.getIsSorted();
                  return (
                    <th
                      key={h.id}
                      onClick={h.column.getToggleSortingHandler()}
                      className="text-left font-medium text-[12px] uppercase tracking-wide text-muted-foreground px-3 py-2.5 cursor-pointer select-none whitespace-nowrap hover:text-foreground transition-colors"
                    >
                      <span className="inline-flex items-center gap-1">
                        <table.FlexRender header={h} />
                        {s === "asc" ? <ArrowUp className="w-3 h-3" /> : s === "desc" ? <ArrowDown className="w-3 h-3" /> : <ArrowUpDown className="w-3 h-3 opacity-30" />}
                      </span>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((r) => (
                <tr key={r.id} className={`border-t border-border hover:bg-accent/50 transition-colors ${r.original.isDormitory ? "bg-[#B3412E]/[0.03]" : ""}`}>
                  {r.getAllCells().map((c) => (
                    <td key={c.id} className="px-3 py-2 whitespace-nowrap">
                      <table.FlexRender cell={c} />
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="py-14">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <MapPinOff className="w-6 h-6" />
                    <p className="text-sm">Ningún municipio coincide con la búsqueda.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>
          {filtered === 0 ? 0 : pageIndex * pageSize + 1}–{Math.min((pageIndex + 1) * pageSize, filtered)} de <span className="tnum">{filtered}</span> municipios
        </span>
        <div className="flex items-center gap-1">
          <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="h-7 px-2 rounded-md border border-border hover:bg-accent disabled:opacity-40 inline-flex items-center gap-1">
            <ChevronLeft className="w-3.5 h-3.5" /> Anterior
          </button>
          <span className="px-2 tnum">
            {pageIndex + 1} / {Math.max(1, table.getPageCount())}
          </span>
          <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="h-7 px-2 rounded-md border border-border hover:bg-accent disabled:opacity-40 inline-flex items-center gap-1">
            Siguiente <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
