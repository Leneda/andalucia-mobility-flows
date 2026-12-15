import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetMobilitySummary,
  useGetMobilityFlows,
  useGetDormitoryTowns,
  useGetDayComparison,
  useGetPipelineInfo,
} from "@workspace/api-client-react";
import { CSVLink } from "react-csv";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@workspace/ecomove-andalucia-ds/components/ui/card";
import { Skeleton } from "@workspace/ecomove-andalucia-ds/components/ui/skeleton";
import { Slider } from "@workspace/ecomove-andalucia-ds/components/ui/slider";
import {
  RefreshCw, ChevronDown, Check, Sun, Moon, Download, Printer, ArrowUp, ArrowDown,
  Workflow, CheckCircle2, Circle, AlertTriangle, FileCode2, Database, Layers,
  Leaf, Bus, Gauge, Building2, Sparkles,
} from "lucide-react";
import { MobilityMap, MAP_COLORS } from "@/components/mobility-map";
import { TownsTable } from "@/components/towns-table";

type Province = "sevilla" | "malaga";
type DayType = "laborable" | "festivo";

const CHART_COLORS = {
  laborable: "#1E4FA8",
  festivo: "#D99A2B",
  capital: "#B3412E",
  sage: "#4E7D74",
};

const DATA_SOURCES = ["MITMA Estudio de Movilidad", "DERA · IECA", "Pipeline Python"];

const INTERVAL_OPTIONS = [
  { label: "Cada 5 min", ms: 5 * 60 * 1000 },
  { label: "Cada 15 min", ms: 15 * 60 * 1000 },
  { label: "Cada 1 hora", ms: 60 * 60 * 1000 },
];

const nf = new Intl.NumberFormat("es-ES");
const cf = new Intl.NumberFormat("es-ES", { notation: "compact", maximumFractionDigits: 1 });

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div style={{ backgroundColor: "#fff", borderRadius: 6, padding: "10px 14px", border: "1px solid #e0dccf", color: "#1a1f2e", fontSize: 13 }}>
      <div style={{ marginBottom: 6, fontWeight: 600 }}>{label}</div>
      {payload.map((e: any, i: number) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: e.color, display: "inline-block" }} />
          <span style={{ color: "#555" }}>{e.name}</span>
          <span style={{ marginLeft: "auto", fontWeight: 600, fontFamily: "IBM Plex Mono, monospace" }}>
            {typeof e.value === "number" ? nf.format(e.value) : e.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function ChartLegend({ payload }: any) {
  if (!payload?.length) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 16px", fontSize: 13 }}>
      {payload.map((e: any, i: number) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: e.color, display: "inline-block" }} />
          <span>{e.value}</span>
        </div>
      ))}
    </div>
  );
}

function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="inline-flex p-0.5 rounded-lg bg-muted border border-border h-9">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`px-3.5 rounded-md text-[13px] font-medium transition-all ${value === o.value ? "bg-card text-foreground shadow-[0_1px_3px_rgb(20_30_60/0.15)]" : "text-muted-foreground hover:text-foreground"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function CsvButton({ data, filename, show, isDark }: { data: object[]; filename: string; show: boolean; isDark: boolean }) {
  if (!show || data.length === 0) return null;
  return (
    <CSVLink
      data={data}
      filename={filename}
      className="print:hidden flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors hover:opacity-80 shrink-0"
      style={{ backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#ECE7DA", color: isDark ? "#c8c9cc" : "#4b5563" }}
      aria-label="Exportar datos en CSV"
      title="Exportar CSV"
    >
      <Download className="w-3.5 h-3.5" />
    </CSVLink>
  );
}

function ChartCard({ title, desc, action, children, className = "" }: { title: string; desc?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card className={`shadcn-card ${className}`}>
      <CardHeader className="px-4 pt-4 pb-2 flex-row items-start justify-between space-y-0 gap-3">
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          {desc && <CardDescription className="text-[12px] mt-1">{desc}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <CardContent className="px-4 pb-4">{children}</CardContent>
    </Card>
  );
}

function ErrorBox({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="h-[260px] flex flex-col items-center justify-center gap-3 text-muted-foreground">
      <AlertTriangle className="w-6 h-6 text-destructive" />
      <p className="text-sm">No se pudieron cargar los datos.</p>
      <button onClick={onRetry} className="text-[13px] px-3 h-8 rounded-md border border-border hover:bg-accent">Reintentar</button>
    </div>
  );
}

function Kpi({ label, value, sub, loading, tone = "primary", delay = 0 }: { label: string; value: ReactNode; sub?: ReactNode; loading: boolean; tone?: "primary" | "capital" | "festivo"; delay?: number }) {
  const color = tone === "capital" ? CHART_COLORS.capital : tone === "festivo" ? "#B57A12" : undefined;
  return (
    <Card className="shadcn-card ma-rise" style={{ animationDelay: `${delay}ms` }}>
      <CardContent className="p-4">
        {loading ? (
          <>
            <Skeleton className="h-3.5 w-24 mb-3" />
            <Skeleton className="h-7 w-28 mb-2" />
            <Skeleton className="h-3 w-20" />
          </>
        ) : (
          <>
            <p className="text-[12px] uppercase tracking-wide text-muted-foreground font-medium">{label}</p>
            <p className="font-display text-[26px] font-bold mt-1 leading-none tnum text-primary" style={color ? { color } : undefined}>{value}</p>
            {sub && <div className="text-[12px] text-muted-foreground mt-2">{sub}</div>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [province, setProvince] = useState<Province>("sevilla");
  const [dayType, setDayType] = useState<DayType>("laborable");
  const [topN, setTopN] = useState(10);
  const [topNDraft, setTopNDraft] = useState(10);
  const [threshold, setThreshold] = useState(40);
  const [thresholdDraft, setThresholdDraft] = useState(40);
  const [isDark, setIsDark] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [intervalMs, setIntervalMs] = useState(5 * 60 * 1000);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [secondaryTab, setSecondaryTab] = useState<"none" | "metricas" | "comparativa" | "tabla" | "pipeline">("none");
  const [isSpinning, setIsSpinning] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const summaryQ = useGetMobilitySummary({ province, dayType, threshold });
  const flowsQ = useGetMobilityFlows({ province, dayType, topN });
  const townsQ = useGetDormitoryTowns({ province, dayType, threshold, topN: 30 });
  const compQ = useGetDayComparison({ province });
  const pipeQ = useGetPipelineInfo();

  const ld = (q: { isLoading: boolean; isFetching: boolean }) => q.isLoading || q.isFetching;
  const sLoading = ld(summaryQ);
  const fLoading = ld(flowsQ);
  const tLoading = ld(townsQ);
  const cLoading = ld(compQ);
  const pLoading = ld(pipeQ);
  const anyLoading = sLoading || fLoading || tLoading || cLoading || pLoading;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    if (anyLoading) {
      setIsSpinning(true);
      return undefined;
    }
    const t = setTimeout(() => setIsSpinning(false), 600);
    return () => clearTimeout(t);
  }, [anyLoading]);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => queryClient.invalidateQueries(), Math.max(intervalMs, 5 * 60 * 1000));
    return () => clearInterval(id);
  }, [autoRefresh, intervalMs, queryClient]);

  const handleRefresh = () => queryClient.invalidateQueries();

  const summary = summaryQ.data;
  const flows = useMemo(() => flowsQ.data?.flows ?? [], [flowsQ.data]);
  const towns = useMemo(() => townsQ.data?.municipalities ?? [], [townsQ.data]);
  const hourly = compQ.data?.hourlyProfile ?? [];
  const comarcas = compQ.data?.comarcaComparison ?? [];
  const distances = compQ.data?.distanceDistribution ?? [];
  const pipe = pipeQ.data;

  const flowChart = useMemo(
    () => flows.map((f) => ({ ...f, label: `${f.originName} → ${f.destName}` })),
    [flows],
  );
  const flowsCsv = useMemo(
    () => flows.map((f) => ({
      origen_ine: f.originCode, origen: f.originName, destino_ine: f.destCode, destino: f.destName, comarca: f.comarca,
      viajes: f.trips, viajes_laborable: f.tripsLaborable, viajes_festivo: f.tripsFestivo, delta_pct: f.deltaPct,
      distancia_km: f.distanceKm, hacia_capital: f.isToCapital ? "si" : "no",
    })),
    [flows],
  );
  const townsCsv = useMemo(
    () => towns.map((m) => ({
      codigo_ine: m.ineCode, municipio: m.name, comarca: m.comarca, poblacion: m.population, viajes_salientes: m.outboundTrips,
      viajes_entrantes: m.inboundTrips, viajes_capital: m.tripsToCapital, dependencia_capital_pct: m.capitalDependencyPct,
      ratio_salida_neta: m.netOutflowRatio, indice_laborable: m.workdayIndex,
      clasificacion: m.isCapital ? "Capital" : m.isDormitory ? "Alta dependencia" : "Resto",
    })),
    [towns],
  );
  const dormRank = useMemo(
    () => towns.filter((t) => !t.isCapital).sort((a, b) => b.capitalDependencyPct - a.capitalDependencyPct).slice(0, 8),
    [towns],
  );

  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "#E6E0D2";
  const tickColor = isDark ? "#9a9686" : "#6b6a62";
  const ctrlBg = isDark ? "rgba(255,255,255,0.1)" : "#ECE7DA";
  const ctrlFg = isDark ? "#c8c9cc" : "#4b5563";

  const lastRefreshed = summaryQ.dataUpdatedAt
    ? new Date(summaryQ.dataUpdatedAt).toLocaleString("es-ES", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })
    : null;

  const delta = summary?.laborableVsFestivoDeltaPct ?? 0;
  const capitalName = summary?.capitalName ?? (province === "sevilla" ? "Sevilla" : "Málaga");

  return (
    <div className="min-h-[100dvh] bg-background px-4 md:px-6 pt-6 pb-10">
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="pt-1">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground font-semibold">
              <span className="inline-block w-5 h-[3px] rounded-full" style={{ background: CHART_COLORS.festivo }} />
              Observatorio de movilidad sostenible · Andalucía
            </div>
            <h1 className="font-display font-extrabold text-[30px] md:text-[38px] leading-[1.05] mt-2">
              EcoMove Andalucía
            </h1>
            <p className="text-foreground/85 mt-1.5 text-[15px] max-w-[660px] font-medium">
              Ayudamos a tomar mejores decisiones de transporte y reducir desplazamientos innecesarios.
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-3">
              <span className="text-[12px] text-muted-foreground shrink-0">Fuentes de datos:</span>
              {DATA_SOURCES.map((s) => (
                <span key={s} title={s} className="text-[12px] font-bold rounded px-2 py-0.5 truncate print:!bg-[rgb(229,231,235)] print:!text-[rgb(75,85,99)]" style={{ maxWidth: "26ch", backgroundColor: isDark ? "rgba(255,255,255,0.1)" : "#E6E0D2", color: isDark ? "#c8c9cc" : "#4b4a44" }}>
                  {s}
                </span>
              ))}
            </div>
            {lastRefreshed && <p className="text-[12px] text-muted-foreground mt-2">Última actualización: {lastRefreshed}</p>}
          </div>

          <div className="flex items-center gap-3 pt-2 print:hidden">
            <div className="relative" ref={dropdownRef}>
              <div className="flex items-center rounded-[6px] overflow-hidden h-[26px] text-[12px]" style={{ backgroundColor: ctrlBg, color: ctrlFg }}>
                <button onClick={handleRefresh} disabled={anyLoading} className="flex items-center gap-1 px-2 h-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors disabled:opacity-50">
                  <RefreshCw className={`w-3.5 h-3.5 ${isSpinning ? "animate-spin" : ""}`} />
                  Actualizar
                </button>
                <div className="w-px h-4 shrink-0" style={{ backgroundColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)" }} />
                <button onClick={() => setDropdownOpen((o) => !o)} className="flex items-center justify-center gap-1 px-1.5 h-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors" aria-label="Actualización automática">
                  {autoRefresh && <span className="w-1.5 h-1.5 rounded-full" style={{ background: CHART_COLORS.sage }} />}
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
              {dropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-56 rounded-lg border border-border bg-popover text-popover-foreground shadow-[0_8px_24px_-8px_rgb(20_30_60/0.3)] z-[1000] p-1 ma-rise">
                  <button onClick={() => setAutoRefresh((a) => !a)} className="w-full flex items-center justify-between px-2.5 py-2 rounded-md text-[13px] hover:bg-accent">
                    <span>Actualización automática</span>
                    <span className={`relative w-8 h-[18px] rounded-full transition-colors ${autoRefresh ? "bg-primary" : "bg-muted-foreground/30"}`}>
                      <span className={`absolute top-[2px] w-[14px] h-[14px] rounded-full bg-card transition-transform ${autoRefresh ? "translate-x-[16px]" : "translate-x-[2px]"}`} />
                    </span>
                  </button>
                  <div className="h-px bg-border my-1" />
                  <button onClick={() => { setAutoRefresh(false); setDropdownOpen(false); }} className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] hover:bg-accent">
                    Desactivada {!autoRefresh && <Check className="w-3.5 h-3.5" />}
                  </button>
                  {INTERVAL_OPTIONS.map((o) => (
                    <button key={o.ms} onClick={() => { setIntervalMs(o.ms); setAutoRefresh(true); setDropdownOpen(false); }} className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] hover:bg-accent">
                      {o.label} {autoRefresh && intervalMs === o.ms && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button onClick={() => window.print()} disabled={anyLoading} title="Exportar a PDF" aria-label="Exportar a PDF" className="flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors disabled:opacity-50" style={{ backgroundColor: ctrlBg, color: ctrlFg }}>
              <Printer className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setIsDark((d) => !d)} title="Cambiar modo oscuro" aria-label="Cambiar modo oscuro" className="flex items-center justify-center w-[26px] h-[26px] rounded-[6px] transition-colors" style={{ backgroundColor: ctrlBg, color: ctrlFg }}>
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="sticky top-0 z-[500] -mx-4 md:-mx-6 px-4 md:px-6 py-3 mb-4 bg-background/85 backdrop-blur border-y border-border print:static">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <div className="w-[200px]">
              <label className="text-[12px] text-muted-foreground mb-1 block font-medium">Provincia</label>
              <Segmented value={province} onChange={(v) => setProvince(v as Province)} options={[{ value: "sevilla", label: "Sevilla" }, { value: "malaga", label: "Málaga" }]} />
            </div>
            <div className="w-[220px]">
              <label className="text-[12px] text-muted-foreground mb-1 block font-medium">Tipo de día</label>
              <Segmented value={dayType} onChange={(v) => setDayType(v as DayType)} options={[{ value: "laborable", label: "Laborable" }, { value: "festivo", label: "Festivo" }]} />
            </div>
            <div className="w-[220px]">
              <label className="text-[12px] text-muted-foreground mb-1 flex justify-between font-medium">
                <span>Ranking Top N flujos</span><span className="tnum text-foreground">{topNDraft}</span>
              </label>
              <div className="h-9 flex items-center">
                <Slider min={5} max={25} step={1} value={[topNDraft]} onValueChange={(v) => setTopNDraft(v[0])} onValueCommit={(v) => setTopN(v[0])} aria-label="Top N" />
              </div>
            </div>
            <div className="w-[260px]">
              <label className="text-[12px] text-muted-foreground mb-1 flex justify-between font-medium">
                <span>Umbral de alta dependencia</span><span className="tnum" style={{ color: CHART_COLORS.capital }}>{thresholdDraft}%</span>
              </label>
              <div className="h-9 flex items-center">
                <Slider min={15} max={80} step={1} value={[thresholdDraft]} onValueChange={(v) => setThresholdDraft(v[0])} onValueCommit={(v) => setThreshold(v[0])} aria-label="Umbral de alta dependencia" />
              </div>
            </div>
            <p className="text-[12px] text-muted-foreground max-w-[280px] leading-snug pb-1">
              Se señala un municipio con alta dependencia cuando más del <b className="text-foreground">{thresholdDraft}%</b> de sus viajes salientes terminan en {capitalName}.
            </p>
          </div>
        </div>

        {/* KPIs principales (4 métricas clave para la demo) */}
        {summaryQ.isError ? (
          <Card className="mb-4"><CardContent className="p-0"><ErrorBox onRetry={() => summaryQ.refetch()} /></CardContent></Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
            <Kpi
              delay={0}
              loading={sLoading}
              label="Viajes diarios"
              value={summary ? cf.format(summary.interMunicipalTrips) : "--"}
              sub={summary ? `${summary.provinceName} · día ${dayType === "laborable" ? "laborable" : "festivo"}` : null}
            />
            <Kpi
              delay={60}
              loading={sLoading}
              tone="festivo"
              label="Municipios más conectados"
              value={summary ? summary.topOriginName : "--"}
              sub={summary ? `${cf.format(summary.topOriginTrips)} viajes/día con ${capitalName} · ${summary.totalMunicipalities} municipios` : null}
            />
            <Kpi
              delay={120}
              loading={sLoading}
              tone="capital"
              label="Alta dependencia de la capital"
              value={summary ? summary.dormitoryCount : "--"}
              sub={summary ? `de ${Math.max(1, summary.totalMunicipalities - 1)} municipios · umbral ${summary.threshold}%` : null}
            />
            <Kpi
              delay={180}
              loading={sLoading}
              label="Variación laborable / festivo"
              value={summary ? `${delta > 0 ? "+" : ""}${delta.toFixed(1)}%` : "--"}
              sub={
                <span className="inline-flex items-center gap-1" style={{ color: delta >= 0 ? CHART_COLORS.sage : CHART_COLORS.capital }}>
                  {delta >= 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                  Festivo frente a laborable
                </span>
              }
            />
          </div>
        )}

        {/* Conclusión automática */}
        {!summaryQ.isError && (
          <div className="mb-4 rounded-xl border border-border bg-card px-4 py-3.5">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground mb-2">
              <Sparkles className="w-3.5 h-3.5" style={{ color: CHART_COLORS.sage }} />
              Conclusión automática · {summary?.provinceName ?? (province === "sevilla" ? "Sevilla" : "Málaga")} ({dayType === "laborable" ? "laborable" : "festivo"})
            </div>
            {sLoading || tLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-full" />
              </div>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[13.5px] leading-snug">
                {dormRank[0] && (
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 w-2 h-2 rounded-full shrink-0" style={{ background: CHART_COLORS.capital }} />
                    <span>
                      <b className="text-foreground">{dormRank[0].name}</b> presenta una dependencia elevada de {capitalName} (
                      <b className="tnum" style={{ color: CHART_COLORS.capital }}>{dormRank[0].capitalDependencyPct.toFixed(0)}%</b>).
                    </span>
                  </li>
                )}
                {summary && (
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 w-2 h-2 rounded-full shrink-0" style={{ background: CHART_COLORS.laborable }} />
                    <span>
                      La movilidad {delta < 0 ? "cae" : "aumenta"} un{" "}
                      <b className="tnum text-foreground">{Math.abs(delta).toFixed(1).replace(".", ",")}%</b> en festivos.
                    </span>
                  </li>
                )}
                {summary && (
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 w-2 h-2 rounded-full shrink-0" style={{ background: CHART_COLORS.festivo }} />
                    <span>
                      <b className="text-foreground">{summary.topOriginName}</b> es el principal origen de desplazamientos hacia {capitalName} (
                      <b className="tnum">{nf.format(summary.topOriginTrips)}</b> viajes/día).
                    </span>
                  </li>
                )}
              </ul>
            )}
          </div>
        )}

        {/* Map + dormitory ranking */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          <ChartCard
            className="lg:col-span-2"
            title="Mapa de flujos origen-destino"
            desc={`Polígonos municipales DERA y Top ${topN} flujos MITMA. Grosor proporcional al volumen.`}
            action={<CsvButton data={flowsCsv} filename={`flujos-mapa-${province}-${dayType}.csv`} show={!fLoading} isDark={isDark} />}
          >
            <div className="relative h-[480px]">
              {flowsQ.isError || townsQ.isError ? (
                <ErrorBox onRetry={() => { flowsQ.refetch(); townsQ.refetch(); }} />
              ) : (
                <>
                  <MobilityMap towns={towns} flows={flows} province={province} isDark={isDark} />
                  {(fLoading || tLoading) && (
                    <div className="absolute inset-0 z-[450] rounded-[10px] bg-background/60 backdrop-blur-[2px] p-4">
                      <Skeleton className="w-full h-full" />
                    </div>
                  )}
                  <div className="absolute left-3 bottom-3 z-[440] rounded-lg bg-card/95 border border-border px-3 py-2 text-[12px] space-y-1 shadow-sm">
                    {[
                      { c: MAP_COLORS.capital, l: "Capital" },
                      { c: MAP_COLORS.dormitory, l: "Alta dependencia de la capital" },
                      { c: MAP_COLORS.rest, l: "Resto de municipios" },
                    ].map((x) => (
                      <div key={x.l} className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm" style={{ background: x.c }} />{x.l}</div>
                    ))}
                    <div className="flex items-center gap-2 pt-1 border-t border-border"><span className="w-4 h-[3px] rounded" style={{ background: MAP_COLORS.flowCapital }} />Flujo hacia capital</div>
                    <div className="flex items-center gap-2"><span className="w-4 h-[3px] rounded" style={{ background: MAP_COLORS.flow }} />Otros flujos</div>
                  </div>
                </>
              )}
            </div>
          </ChartCard>

          <ChartCard
            className="border-[#B3412E]/35"
            title="Municipios con alta dependencia de la capital"
            desc={`Proporción de viajes salientes hacia ${capitalName} · umbral actual ${threshold}%`}
            action={<CsvButton data={dormRank.map((m) => ({ municipio: m.name, comarca: m.comarca, dependencia_pct: m.capitalDependencyPct, alta_dependencia: m.isDormitory ? "si" : "no" }))} filename={`dependencia-capital-${province}.csv`} show={!tLoading} isDark={isDark} />}
          >
            {tLoading ? (
              <div className="space-y-3">{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
            ) : dormRank.length === 0 ? (
              <div className="h-[420px] flex items-center justify-center text-sm text-muted-foreground">Sin municipios evaluados.</div>
            ) : (
              <ol className="space-y-2.5">
                {dormRank.map((m, i) => (
                  <li key={m.ineCode} className="group">
                    <div className="flex items-baseline justify-between text-[13px]">
                      <span className="flex items-baseline gap-2 min-w-0">
                        <span className="tnum text-muted-foreground w-5">{String(i + 1).padStart(2, "0")}</span>
                        <span className="font-medium truncate">{m.name}</span>
                        <span className="text-[11px] text-muted-foreground truncate hidden sm:inline">{m.comarca}</span>
                      </span>
                      <span className="tnum font-semibold" style={{ color: m.isDormitory ? CHART_COLORS.capital : undefined }}>{m.capitalDependencyPct.toFixed(1)}%</span>
                    </div>
                    <div className="relative h-2 mt-1 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500 group-hover:opacity-80" style={{ width: `${Math.min(100, m.capitalDependencyPct)}%`, background: m.isDormitory ? CHART_COLORS.capital : CHART_COLORS.laborable }} />
                      <div className="absolute top-0 bottom-0 w-px bg-foreground/60" style={{ left: `${threshold}%` }} />
                    </div>
                  </li>
                ))}
                <li className="text-[11px] text-muted-foreground pt-1">La línea vertical marca el umbral actual ({threshold}%).</li>
              </ol>
            )}
          </ChartCard>
        </div>

        {/* Top flows */}
        <ChartCard
          className="mb-4"
          title={`Top ${topN} flujos intermunicipales`}
          desc="Viajes diarios por par origen-destino, laborable frente a festivo"
          action={<CsvButton data={flowsCsv} filename={`top-${topN}-flujos-${province}.csv`} show={!fLoading} isDark={isDark} />}
        >
          {fLoading ? (
            <Skeleton className="w-full h-[360px]" />
          ) : flowsQ.isError ? (
            <ErrorBox onRetry={() => flowsQ.refetch()} />
          ) : flowChart.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center text-sm text-muted-foreground">No hay flujos para esta selección.</div>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(300, flowChart.length * 30 + 60)} debounce={0}>
              <BarChart data={flowChart} layout="vertical" margin={{ left: 8, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => cf.format(v)} tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                <YAxis type="category" dataKey="label" width={230} tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                <Tooltip content={<ChartTooltip />} isAnimationActive={false} cursor={false} />
                <Legend content={<ChartLegend />} />
                <Bar dataKey="tripsLaborable" name="Laborable" fill={CHART_COLORS.laborable} fillOpacity={0.85} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[0, 2, 2, 0]} />
                <Bar dataKey="tripsFestivo" name="Festivo" fill={CHART_COLORS.festivo} fillOpacity={0.85} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        {/* Impacto esperado (enfoque Ecotech) */}
        <section className="mt-6 mb-4 rounded-xl border border-[#4E7D74]/30 bg-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <div>
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] font-semibold" style={{ color: CHART_COLORS.sage }}>
                <Leaf className="w-3.5 h-3.5" />
                Enfoque Ecotech y sostenibilidad urbana
              </div>
              <h2 className="font-display text-[20px] font-bold mt-1">Impacto esperado</h2>
            </div>
            <p className="text-[13px] text-muted-foreground max-w-[460px]">
              Convertimos los patrones de movilidad intermunicipal en decisiones concretas para descarbonizar los corredores metropolitanos.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                icon: Bus,
                title: "Mejor planificación del transporte público",
                desc: "Refuerzo de líneas de cercanías y autobuses metropolitanos en corredores con alta dependencia diaria.",
              },
              {
                icon: Gauge,
                title: "Menos congestión",
                desc: "Identificación de cuellos de botella en accesos a la capital durante las franjas de mayor demanda.",
              },
              {
                icon: Leaf,
                title: "Menos emisiones",
                desc: "Reducción de desplazamientos innecesarios en vehículo privado mediante alternativas sostenibles.",
              },
              {
                icon: Building2,
                title: "Mejor desarrollo urbano",
                desc: "Fomento de servicios y empleo local en municipios residenciales para equilibrar el territorio.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-lg border border-border bg-background/70 p-3.5">
                  <div className="w-8 h-8 rounded-md flex items-center justify-center mb-2.5" style={{ background: "rgba(78,125,116,0.14)", color: CHART_COLORS.sage }}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-[14px] font-semibold leading-snug">{item.title}</h3>
                  <p className="text-[12.5px] text-muted-foreground mt-1 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Paneles secundarios bajo demanda */}
        <div className="mt-8 mb-4 rounded-xl border border-border bg-card/60 p-4 print:border-0 print:p-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[19px] font-bold">Paneles secundarios</h2>
              <p className="text-[13px] text-muted-foreground">
                Abre vistas detalladas para profundizar en entradas a la capital, perfil horario, tabla municipal o pipeline técnico.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              {(
                [
                  { id: "metricas", label: "Métricas detalladas" },
                  { id: "comparativa", label: "Laborable vs. festivo" },
                  { id: "tabla", label: "Tabla de municipios" },
                  { id: "pipeline", label: "Pipeline MITMA + DERA" },
                ] as const
              ).map((tab) => {
                const active = secondaryTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSecondaryTab((cur) => (cur === tab.id ? "none" : tab.id))}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-medium border transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-foreground border-border hover:bg-accent"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {secondaryTab === "metricas" && (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-4 pt-4 border-t border-border">
              <Kpi delay={0} loading={sLoading} label="Viajes totales" value={summary ? cf.format(summary.totalTrips) : "--"} sub="Incluye movilidad interna" />
              <Kpi delay={40} loading={sLoading} label={`Entrada a ${capitalName}`} value={summary ? cf.format(summary.capitalInboundTrips) : "--"} sub="Viajes con destino capital" />
              <Kpi delay={80} loading={sLoading} label={`Salida de ${capitalName}`} value={summary ? cf.format(summary.capitalOutboundTrips) : "--"} sub="Viajes con origen capital" />
              <Kpi delay={120} loading={sLoading} label="Distancia media" value={summary ? `${summary.avgDistanceKm.toFixed(1)} km` : "--"} sub="Por viaje intermunicipal" />
              <Kpi delay={160} loading={sLoading} tone="festivo" label="Hora punta" value={summary?.peakHour ?? "--"} sub="Franja de mayor actividad" />
            </div>
          )}

          {secondaryTab === "comparativa" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4 pt-4 border-t border-border">
              <ChartCard
                className="lg:col-span-2"
                title="Perfil horario de 24 horas"
                desc="Viajes por hora y entradas a la capital"
                action={<CsvButton data={hourly} filename={`perfil-horario-${province}.csv`} show={!cLoading} isDark={isDark} />}
              >
                {cLoading ? <Skeleton className="w-full h-[300px]" /> : compQ.isError ? <ErrorBox onRetry={() => compQ.refetch()} /> : (
                  <ResponsiveContainer width="100%" height={300} debounce={0}>
                    <AreaChart data={hourly}>
                      <defs>
                        <linearGradient id="gLab" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={CHART_COLORS.laborable} stopOpacity={0.45} />
                          <stop offset="100%" stopColor={CHART_COLORS.laborable} stopOpacity={0.03} />
                        </linearGradient>
                        <linearGradient id="gFes" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={CHART_COLORS.festivo} stopOpacity={0.45} />
                          <stop offset="100%" stopColor={CHART_COLORS.festivo} stopOpacity={0.03} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                      <XAxis dataKey="hour" tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                      <YAxis tickFormatter={(v) => cf.format(v)} tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                      <Tooltip content={<ChartTooltip />} isAnimationActive={false} cursor={{ fill: "rgba(0,0,0,0.05)", stroke: "none" }} />
                      <Legend content={<ChartLegend />} />
                      <Area type="monotone" dataKey="laborableTrips" name="Laborable" stroke={CHART_COLORS.laborable} fill="url(#gLab)" fillOpacity={1} strokeWidth={2} isAnimationActive={false} />
                      <Area type="monotone" dataKey="festivoTrips" name="Festivo" stroke={CHART_COLORS.festivo} fill="url(#gFes)" fillOpacity={1} strokeWidth={2} isAnimationActive={false} />
                      <Area type="monotone" dataKey="capitalInboundLaborable" name="Entrada capital (laborable)" stroke={CHART_COLORS.capital} fill="none" strokeWidth={1.5} strokeDasharray="4 3" isAnimationActive={false} />
                      <Area type="monotone" dataKey="capitalInboundFestivo" name="Entrada capital (festivo)" stroke={CHART_COLORS.sage} fill="none" strokeWidth={1.5} strokeDasharray="2 3" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              <ChartCard title="Movilidad por comarca" desc="Viajes intermunicipales generados" action={<CsvButton data={comarcas} filename={`movilidad-comarca-${province}.csv`} show={!cLoading} isDark={isDark} />}>
                {cLoading ? <Skeleton className="w-full h-[320px]" /> : compQ.isError ? <ErrorBox onRetry={() => compQ.refetch()} /> : (
                  <ResponsiveContainer width="100%" height={Math.max(320, comarcas.length * 34 + 50)} debounce={0}>
                    <BarChart data={comarcas} layout="vertical" margin={{ left: 4, right: 12 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                      <XAxis type="number" tickFormatter={(v) => cf.format(v)} tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                      <YAxis type="category" dataKey="comarca" width={140} tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                      <Tooltip content={<ChartTooltip />} isAnimationActive={false} cursor={false} />
                      <Legend content={<ChartLegend />} />
                      <Bar dataKey="laborableTrips" name="Laborable" fill={CHART_COLORS.laborable} fillOpacity={0.85} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[0, 2, 2, 0]} />
                      <Bar dataKey="festivoTrips" name="Festivo" fill={CHART_COLORS.festivo} fillOpacity={0.85} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[0, 2, 2, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              <ChartCard title="Distribución por distancia" desc="Viajes según tramo de distancia recorrida" action={<CsvButton data={distances} filename={`distribucion-distancia-${province}.csv`} show={!cLoading} isDark={isDark} />}>
                {cLoading ? <Skeleton className="w-full h-[320px]" /> : compQ.isError ? <ErrorBox onRetry={() => compQ.refetch()} /> : (
                  <ResponsiveContainer width="100%" height={320} debounce={0}>
                    <BarChart data={distances}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis dataKey="bucket" tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                      <YAxis tickFormatter={(v) => cf.format(v)} tick={{ fontSize: 12, fill: tickColor }} stroke={tickColor} />
                      <Tooltip content={<ChartTooltip />} isAnimationActive={false} cursor={false} />
                      <Legend content={<ChartLegend />} />
                      <Bar dataKey="laborableTrips" name="Laborable" fill={CHART_COLORS.laborable} fillOpacity={0.85} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
                      <Bar dataKey="festivoTrips" name="Festivo" fill={CHART_COLORS.festivo} fillOpacity={0.85} activeBar={{ fillOpacity: 1 }} isAnimationActive={false} radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            </div>
          )}

          {secondaryTab === "tabla" && (
            <div className="mt-4 pt-4 border-t border-border">
              <ChartCard
                title="Indicadores municipales"
                desc="Tabla completa ordenable con geometría DERA y métricas MITMA"
                action={<CsvButton data={townsCsv} filename={`municipios-${province}-${dayType}.csv`} show={!tLoading} isDark={isDark} />}
              >
                {tLoading ? (
                  <div className="space-y-2"><Skeleton className="h-8 w-64" /><Skeleton className="h-10 w-full" />{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
                ) : townsQ.isError ? <ErrorBox onRetry={() => townsQ.refetch()} /> : (
                  <TownsTable data={towns} />
                )}
              </ChartCard>
            </div>
          )}

          {secondaryTab === "pipeline" && (
            <div className="mt-4 pt-4 border-t border-border">
              <ChartCard
                title="Pipeline Python (MITMA + DERA)"
                desc="Proceso ETL que alimenta EcoMove Andalucía"
                action={<CsvButton data={pipe?.steps ?? []} filename="pipeline-etl.csv" show={!pLoading} isDark={isDark} />}
              >
                {pLoading ? (
                  <div className="grid md:grid-cols-3 gap-4"><Skeleton className="h-40" /><Skeleton className="h-40 md:col-span-2" /></div>
                ) : pipeQ.isError || !pipe ? <ErrorBox onRetry={() => pipeQ.refetch()} /> : (
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <dl className="md:col-span-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-[13px]">
                      <dt className="text-muted-foreground flex items-center gap-1.5"><FileCode2 className="w-3.5 h-3.5" />Python</dt><dd className="tnum">{pipe.pythonVersion}</dd>
                      <dt className="text-muted-foreground flex items-center gap-1.5"><Database className="w-3.5 h-3.5" />Dataset MITMA</dt><dd>{pipe.mitmaDataset}</dd>
                      <dt className="text-muted-foreground flex items-center gap-1.5"><Layers className="w-3.5 h-3.5" />Capa DERA</dt><dd>{pipe.deraLayer}</dd>
                      <dt className="text-muted-foreground">Provincias</dt><dd>{pipe.provincesCovered.join(", ")}</dd>
                      <dt className="text-muted-foreground">Registros</dt><dd className="tnum font-semibold">{nf.format(pipe.totalRecordsProcessed)}</dd>
                      <dt className="text-muted-foreground">Generado</dt><dd className="tnum">{new Date(pipe.generatedAt).toLocaleString("es-ES")}</dd>
                      <dt className="text-muted-foreground">Script ETL</dt><dd><code className="tnum text-[12px] px-1.5 py-0.5 rounded bg-muted">{pipe.scriptPath}</code></dd>
                      <dt className="text-muted-foreground">Streamlit</dt><dd><code className="tnum text-[12px] px-1.5 py-0.5 rounded bg-muted">streamlit run {pipe.streamlitPath}</code></dd>
                    </dl>
                    <ol className="md:col-span-3 relative">
                      {pipe.steps.map((s, i) => {
                        const ok = /ok|complet|success|done/i.test(s.status);
                        return (
                          <li key={s.id} className="relative pl-8 pb-4 last:pb-0">
                            {i < pipe.steps.length - 1 && <span className="absolute left-[9px] top-5 bottom-0 w-px bg-border" />}
                            <span className="absolute left-0 top-0.5">
                              {ok ? <CheckCircle2 className="w-[19px] h-[19px]" style={{ color: CHART_COLORS.sage }} /> : <Circle className="w-[19px] h-[19px] text-muted-foreground" />}
                            </span>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-[13px] font-medium">{s.name}</span>
                              <span className="tnum text-[12px] text-muted-foreground">{nf.format(s.records)} registros</span>
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-[12px] text-muted-foreground">
                              <Workflow className="w-3 h-3" /> {s.tool}
                              <span className="px-1.5 rounded text-[11px] font-medium" style={{ background: ok ? "rgba(78,125,116,0.14)" : "rgba(127,127,127,0.14)", color: ok ? CHART_COLORS.sage : undefined }}>{s.status}</span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}
              </ChartCard>
            </div>
          )}
        </div>

        <p className="text-[11px] text-muted-foreground mt-6 text-center">
          EcoMove Andalucía · Datos: Ministerio de Transportes y Movilidad Sostenible (MITMA) · Datos Espaciales de Referencia de Andalucía (DERA, IECA). Cartografía base © OpenStreetMap.
        </p>
      </div>
    </div>
  );
}
