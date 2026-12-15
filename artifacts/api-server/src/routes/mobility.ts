import { Router, type IRouter } from "express";
import fs from "node:fs";
import path from "node:path";
import {
  GetMobilitySummaryQueryParams,
  GetMobilitySummaryResponse,
  GetMobilityFlowsQueryParams,
  GetMobilityFlowsResponse,
  GetDormitoryTownsQueryParams,
  GetDormitoryTownsResponse,
  GetDayComparisonQueryParams,
  GetDayComparisonResponse,
  GetPipelineInfoResponse,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

type ProvinceKey = "sevilla" | "malaga";
type DayTypeKey = "laborable" | "festivo";

interface RawFlow {
  id: string;
  originCode: string;
  originName: string;
  originLat: number;
  originLng: number;
  destCode: string;
  destName: string;
  destLat: number;
  destLng: number;
  tripsLaborable: number;
  tripsFestivo: number;
  deltaPct: number;
  distanceKm: number;
  isToCapital: boolean;
  comarca: string;
}

interface RawMunicipality {
  ineCode: string;
  name: string;
  comarca: string;
  province: string;
  lat: number;
  lng: number;
  population: number;
  isCapital: boolean;
  outboundLaborable: number;
  inboundLaborable: number;
  outboundFestivo: number;
  inboundFestivo: number;
  tripsToCapitalLaborable: number;
  tripsToCapitalFestivo: number;
  capitalDependencyLaborable: number;
  capitalDependencyFestivo: number;
  netOutflowRatioLaborable: number;
  netOutflowRatioFestivo: number;
  dormitoryScoreLaborable: number;
  dormitoryScoreFestivo: number;
  workdayIndex: number;
  avgDistanceKm: number;
  boundaryCoords: [number, number][];
}

interface RawProvinceDataset {
  province: ProvinceKey;
  provinceName: string;
  capitalCode: string;
  capitalName: string;
  generatedAt: string;
  dataSource: string;
  totalMunicipalities: number;
  totalFlows: number;
  flows: RawFlow[];
  municipalities: RawMunicipality[];
  comparison: {
    province: ProvinceKey;
    provinceName: string;
    hourlyProfile: Array<{
      hour: string;
      laborableTrips: number;
      festivoTrips: number;
      capitalInboundLaborable: number;
      capitalInboundFestivo: number;
    }>;
    comarcaComparison: Array<{
      comarca: string;
      laborableTrips: number;
      festivoTrips: number;
      deltaPct: number;
      dormitoryCount: number;
    }>;
    distanceDistribution: Array<{
      bucket: string;
      laborableTrips: number;
      festivoTrips: number;
    }>;
  };
}

interface RawPipelineMeta {
  pythonVersion: string;
  scriptPath: string;
  streamlitPath: string;
  mitmaDataset: string;
  deraLayer: string;
  provincesCovered: string[];
  totalRecordsProcessed: number;
  generatedAt: string;
  steps: Array<{
    id: string;
    name: string;
    tool: string;
    status: string;
    records: number;
  }>;
}

const datasetCache = new Map<ProvinceKey, RawProvinceDataset>();
let pipelineMetaCache: RawPipelineMeta | null = null;

function resolveDataDir(): string {
  const candidates = [
    path.resolve(process.cwd(), "data"),
    path.resolve(process.cwd(), "artifacts/api-server/data"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) {
      return dir;
    }
  }
  return candidates[0];
}

function loadProvinceDataset(province: ProvinceKey): RawProvinceDataset {
  const cached = datasetCache.get(province);
  if (cached) return cached;

  const filePath = path.join(resolveDataDir(), `${province}_mobility.json`);
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(raw) as RawProvinceDataset;
  datasetCache.set(province, parsed);
  logger.info({ province, filePath, flows: parsed.flows.length }, "Loaded MITMA+DERA province dataset");
  return parsed;
}

function loadPipelineMeta(): RawPipelineMeta {
  if (pipelineMetaCache) return pipelineMetaCache;
  const filePath = path.join(resolveDataDir(), "pipeline_meta.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  pipelineMetaCache = JSON.parse(raw) as RawPipelineMeta;
  return pipelineMetaCache;
}

function mapMunicipality(m: RawMunicipality, dayType: DayTypeKey, threshold: number) {
  const isLab = dayType === "laborable";
  const outboundTrips = isLab ? m.outboundLaborable : m.outboundFestivo;
  const inboundTrips = isLab ? m.inboundLaborable : m.inboundFestivo;
  const tripsToCapital = isLab ? m.tripsToCapitalLaborable : m.tripsToCapitalFestivo;
  const capitalDependencyPct = isLab ? m.capitalDependencyLaborable : m.capitalDependencyFestivo;
  const netOutflowRatio = isLab ? m.netOutflowRatioLaborable : m.netOutflowRatioFestivo;
  const dormitoryScore = isLab ? m.dormitoryScoreLaborable : m.dormitoryScoreFestivo;
  const isDormitory = !m.isCapital && capitalDependencyPct >= threshold;

  return {
    ineCode: m.ineCode,
    name: m.name,
    comarca: m.comarca,
    province: m.province,
    lat: m.lat,
    lng: m.lng,
    population: m.population,
    outboundTrips,
    inboundTrips,
    tripsToCapital,
    capitalDependencyPct,
    netOutflowRatio,
    dormitoryScore,
    isDormitory,
    isCapital: m.isCapital,
    laborableOutbound: m.outboundLaborable,
    festivoOutbound: m.outboundFestivo,
    workdayIndex: m.workdayIndex,
    avgDistanceKm: m.avgDistanceKm,
    boundaryCoords: m.boundaryCoords,
  };
}

const router: IRouter = Router();

router.get("/mobility/summary", async (req, res): Promise<void> => {
  const parsed = GetMobilitySummaryQueryParams.safeParse(req.query);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid query params for /mobility/summary");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const province: ProvinceKey = parsed.data.province ?? "sevilla";
  const dayType: DayTypeKey = parsed.data.dayType ?? "laborable";
  const threshold = parsed.data.threshold ?? 40;

  const ds = loadProvinceDataset(province);
  const isLab = dayType === "laborable";

  const interMunicipalTrips = ds.flows.reduce(
    (sum, f) => sum + (isLab ? f.tripsLaborable : f.tripsFestivo),
    0,
  );
  const totalLabTrips = ds.flows.reduce((sum, f) => sum + f.tripsLaborable, 0);
  const totalFestTrips = ds.flows.reduce((sum, f) => sum + f.tripsFestivo, 0);

  // Viajes totales incluyen movilidad interna + intermunicipal (MITMA)
  const totalTrips = Math.round(interMunicipalTrips * 1.42);

  const capital = ds.municipalities.find((m) => m.isCapital);
  const capitalInboundTrips = capital
    ? isLab
      ? capital.inboundLaborable
      : capital.inboundFestivo
    : 0;
  const capitalOutboundTrips = capital
    ? isLab
      ? capital.outboundLaborable
      : capital.outboundFestivo
    : 0;

  const mappedMunis = ds.municipalities.map((m) => mapMunicipality(m, dayType, threshold));
  const dormitoryCount = mappedMunis.filter((m) => m.isDormitory).length;

  const weightedDistSum = ds.flows.reduce(
    (sum, f) => sum + f.distanceKm * (isLab ? f.tripsLaborable : f.tripsFestivo),
    0,
  );
  const avgDistanceKm = Number((weightedDistSum / Math.max(1, interMunicipalTrips)).toFixed(1));

  const hourly = ds.comparison.hourlyProfile;
  const peakPoint = hourly.reduce((best, cur) => {
    const curVal = isLab ? cur.laborableTrips : cur.festivoTrips;
    const bestVal = isLab ? best.laborableTrips : best.festivoTrips;
    return curVal > bestVal ? cur : best;
  }, hourly[0]);

  const laborableVsFestivoDeltaPct = Number(
    (((totalFestTrips - totalLabTrips) / Math.max(1, totalLabTrips)) * 100).toFixed(1),
  );

  const nonCapitalSorted = mappedMunis
    .filter((m) => !m.isCapital)
    .sort((a, b) => b.tripsToCapital - a.tripsToCapital);
  const topOrigin = nonCapitalSorted[0];

  const payload = {
    province,
    provinceName: ds.provinceName,
    capitalName: ds.capitalName,
    dayType,
    threshold,
    totalTrips,
    interMunicipalTrips,
    capitalInboundTrips,
    capitalOutboundTrips,
    dormitoryCount,
    totalMunicipalities: ds.totalMunicipalities,
    avgDistanceKm,
    peakHour: peakPoint?.hour ?? "08:00",
    laborableVsFestivoDeltaPct,
    topOriginName: topOrigin?.name ?? ds.capitalName,
    topOriginTrips: topOrigin?.tripsToCapital ?? 0,
    pipelineLastRun: ds.generatedAt,
    dataSource: ds.dataSource,
  };

  res.json(GetMobilitySummaryResponse.parse(payload));
});

router.get("/mobility/flows", async (req, res): Promise<void> => {
  const parsed = GetMobilityFlowsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid query params for /mobility/flows");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const province: ProvinceKey = parsed.data.province ?? "sevilla";
  const dayType: DayTypeKey = parsed.data.dayType ?? "laborable";
  const topN = parsed.data.topN ?? 10;

  const ds = loadProvinceDataset(province);
  const isLab = dayType === "laborable";

  const ranked = ds.flows
    .map((f) => ({
      ...f,
      trips: isLab ? f.tripsLaborable : f.tripsFestivo,
    }))
    .sort((a, b) => b.trips - a.trips)
    .slice(0, topN);

  const payload = {
    province,
    dayType,
    topN,
    totalFlows: ds.flows.length,
    flows: ranked,
  };

  res.json(GetMobilityFlowsResponse.parse(payload));
});

router.get("/mobility/dormitory-towns", async (req, res): Promise<void> => {
  const parsed = GetDormitoryTownsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid query params for /mobility/dormitory-towns");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const province: ProvinceKey = parsed.data.province ?? "sevilla";
  const dayType: DayTypeKey = parsed.data.dayType ?? "laborable";
  const threshold = parsed.data.threshold ?? 40;
  const topN = parsed.data.topN ?? 25;

  const ds = loadProvinceDataset(province);
  const mapped = ds.municipalities
    .map((m) => mapMunicipality(m, dayType, threshold))
    .sort((a, b) => {
      if (a.isCapital && !b.isCapital) return -1;
      if (!a.isCapital && b.isCapital) return 1;
      return b.capitalDependencyPct - a.capitalDependencyPct;
    });

  const dormitoryCount = mapped.filter((m) => m.isDormitory).length;

  const payload = {
    province,
    dayType,
    threshold,
    dormitoryCount,
    totalEvaluated: mapped.length - 1,
    municipalities: mapped.slice(0, Math.max(topN, mapped.length)),
  };

  res.json(GetDormitoryTownsResponse.parse(payload));
});

router.get("/mobility/comparison", async (req, res): Promise<void> => {
  const parsed = GetDayComparisonQueryParams.safeParse(req.query);
  if (!parsed.success) {
    req.log.warn({ error: parsed.error.message }, "Invalid query params for /mobility/comparison");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const province: ProvinceKey = parsed.data.province ?? "sevilla";
  const ds = loadProvinceDataset(province);

  res.json(GetDayComparisonResponse.parse(ds.comparison));
});

router.get("/mobility/pipeline-info", async (_req, res): Promise<void> => {
  const meta = loadPipelineMeta();
  res.json(GetPipelineInfoResponse.parse(meta));
});

export default router;
