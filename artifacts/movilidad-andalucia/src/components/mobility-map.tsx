import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MobilityFlow, MunicipalityMobility } from "@workspace/api-client-react";

export const MAP_COLORS = {
  capital: "#1E4FA8",
  dormitory: "#B3412E",
  rest: "#7C8A7A",
  flow: "#D99A2B",
  flowCapital: "#1E4FA8",
};

const nf = new Intl.NumberFormat("es-ES");

function toLatLng(c: number[]): [number, number] {
  // DERA coordinates may arrive as [lng, lat]; Andalucía lat ~36-38, lng ~ -7..-2
  return Math.abs(c[0]) < 20 && Math.abs(c[1]) > 20 ? [c[1], c[0]] : [c[0], c[1]];
}

function muniTip(m: MunicipalityMobility, flowTrips?: number) {
  const tipo = m.isCapital ? "Capital" : m.isDormitory ? "Alta dependencia de la capital" : "Resto de municipios";
  return `<div style="min-width:190px">
    <div style="font-weight:600;font-size:13px">${m.name}</div>
    <div style="opacity:.7;margin-bottom:6px">${m.comarca} · ${tipo}</div>
    <div style="display:grid;grid-template-columns:1fr auto;gap:2px 12px">
      <span>Población</span><b>${nf.format(m.population)}</b>
      <span>Viajes salientes</span><b>${nf.format(m.outboundTrips)}</b>
      <span>Viajes entrantes</span><b>${nf.format(m.inboundTrips)}</b>
      <span>Dependencia capital</span><b>${m.capitalDependencyPct.toFixed(1)}%</b>
      ${flowTrips !== undefined ? `<span>Volumen del flujo</span><b>${nf.format(flowTrips)}</b>` : ""}
    </div></div>`;
}

export function MobilityMap({
  towns,
  flows,
  province,
  isDark,
}: {
  towns: MunicipalityMobility[];
  flows: MobilityFlow[];
  province: string;
  isDark: boolean;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const fittedRef = useRef<string>("");

  useEffect(() => {
    if (!elRef.current || mapRef.current) return;
    const map = L.map(elRef.current, { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView([37.3, -5.5], 8);
    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    tileRef.current?.remove();
    tileRef.current = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);
    tileRef.current.bringToBack();
    const tilePane = map.getPane("tilePane");
    if (tilePane) {
      tilePane.style.filter = isDark
        ? "invert(100%) hue-rotate(180deg) brightness(90%) contrast(88%) saturate(75%)"
        : "saturate(70%) brightness(102%)";
    }
  }, [isDark]);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerRef.current;
    if (!map || !group) return;
    group.clearLayers();
    const byCode = new Map(towns.map((t) => [t.ineCode, t]));
    const bounds = L.latLngBounds([]);

    towns.forEach((m) => {
      const color = m.isCapital ? MAP_COLORS.capital : m.isDormitory ? MAP_COLORS.dormitory : MAP_COLORS.rest;
      if (m.boundaryCoords?.length > 2) {
        const poly = L.polygon(m.boundaryCoords.map(toLatLng), {
          color,
          weight: 1,
          opacity: 0.7,
          fillColor: color,
          fillOpacity: m.isCapital ? 0.28 : m.isDormitory ? 0.24 : 0.08,
        });
        poly.bindTooltip(muniTip(m), { className: "ma-tip", sticky: true });
        poly.on("mouseover", () => poly.setStyle({ weight: 2.5, fillOpacity: 0.4 }));
        poly.on("mouseout", () => poly.setStyle({ weight: 1, fillOpacity: m.isCapital ? 0.28 : m.isDormitory ? 0.24 : 0.08 }));
        poly.addTo(group);
        bounds.extend(poly.getBounds());
      }
    });

    const max = Math.max(1, ...flows.map((f) => f.trips));
    flows.forEach((f) => {
      const w = 1.5 + 9 * (f.trips / max);
      const line = L.polyline(
        [
          [f.originLat, f.originLng],
          [f.destLat, f.destLng],
        ],
        { color: f.isToCapital ? MAP_COLORS.flowCapital : MAP_COLORS.flow, weight: w, opacity: 0.55, lineCap: "round" },
      );
      const o = byCode.get(f.originCode);
      const head = `<div style="font-weight:600;font-size:13px;margin-bottom:4px">${f.originName} → ${f.destName}</div>`;
      const body = o
        ? muniTip(o, f.trips)
        : `<div>${f.comarca}</div><div>Volumen del flujo: <b>${nf.format(f.trips)}</b></div>`;
      line.bindTooltip(head + body + `<div style="margin-top:4px;opacity:.7">Distancia ${f.distanceKm.toFixed(1)} km · Δ ${f.deltaPct > 0 ? "+" : ""}${f.deltaPct.toFixed(1)}% lab./fest.</div>`, {
        className: "ma-tip",
        sticky: true,
      });
      line.bindPopup(head + body, { className: "ma-pop" });
      line.on("mouseover", () => line.setStyle({ opacity: 0.95 }));
      line.on("mouseout", () => line.setStyle({ opacity: 0.55 }));
      line.addTo(group);
      bounds.extend([f.originLat, f.originLng]);
      bounds.extend([f.destLat, f.destLng]);
    });

    towns.forEach((m) => {
      const color = m.isCapital ? MAP_COLORS.capital : m.isDormitory ? MAP_COLORS.dormitory : MAP_COLORS.rest;
      const c = L.circleMarker([m.lat, m.lng], {
        radius: m.isCapital ? 7 : m.isDormitory ? 4.5 : 3,
        color: isDark ? "#0f1626" : "#fbf8f1",
        weight: 1.5,
        fillColor: color,
        fillOpacity: 1,
      });
      c.bindTooltip(muniTip(m), { className: "ma-tip" });
      c.addTo(group);
      bounds.extend([m.lat, m.lng]);
    });

    if (bounds.isValid() && fittedRef.current !== province) {
      fittedRef.current = province;
      map.fitBounds(bounds, { padding: [24, 24] });
    }
  }, [towns, flows, province, isDark]);

  return <div ref={elRef} className="w-full h-full min-h-[460px] rounded-[10px] overflow-hidden" />;
}
