"""
Dashboard interactivo de Movilidad Intermunicipal de Andalucía (MITMA + DERA) en Streamlit.
Permite ejecutar localmente con:
    pip install -r pipeline/requirements.txt
    python3 pipeline/run_pipeline.py
    streamlit run pipeline/streamlit_app.py
"""

from __future__ import annotations

import json
from pathlib import Path

import folium
import pandas as pd
import plotly.express as px
import streamlit as st
from streamlit_folium import st_folium

st.set_page_config(
    page_title="Movilidad Andalucía — MITMA & DERA",
    layout="wide",
)

DATA_DIR = Path(__file__).resolve().parent.parent / "artifacts" / "api-server" / "data"


@st.cache_data
def load_province_data(province: str) -> dict:
    with (DATA_DIR / f"{province}_mobility.json").open("r", encoding="utf-8") as fh:
        return json.load(fh)


st.title("Observatorio de Movilidad Intermunicipal de Andalucía (MITMA + DERA)")
st.caption(
    "Análisis de flujos origen-destino, comparativa laborable vs. festivo y detección de pueblos dormitorio en Sevilla y Málaga."
)

# Controles laterales
with st.sidebar:
    st.header("Parámetros de análisis")
    province_label = st.selectbox("Provincia", ["Sevilla", "Málaga"])
    province = "sevilla" if province_label == "Sevilla" else "malaga"

    day_label = st.radio("Tipo de día", ["Laborable", "Festivo"], horizontal=True)
    day_type = "laborable" if day_label == "Laborable" else "festivo"

    top_n = st.slider("Ranking Top N flujos", min_value=5, max_value=25, value=10, step=1)
    threshold = st.slider(
        "Umbral pueblo dormitorio (% salidas hacia capital)",
        min_value=15,
        max_value=80,
        value=40,
        step=5,
    )

data = load_province_data(province)

# Preparar DataFrames
flows_df = pd.DataFrame(data["flows"])
trips_col = "tripsLaborable" if day_type == "laborable" else "tripsFestivo"
flows_df["viajes"] = flows_df[trips_col]
top_flows = flows_df.sort_values("viajes", ascending=False).head(top_n)

munis_df = pd.DataFrame(data["municipalities"])
dep_col = "capitalDependencyLaborable" if day_type == "laborable" else "capitalDependencyFestivo"
out_col = "outboundLaborable" if day_type == "laborable" else "outboundFestivo"
in_col = "inboundLaborable" if day_type == "laborable" else "inboundFestivo"
munis_df["dependencia_capital_pct"] = munis_df[dep_col]
munis_df["es_pueblo_dormitorio"] = (~munis_df["isCapital"]) & (
    munis_df["dependencia_capital_pct"] >= threshold
)

# KPIs principales
col1, col2, col3, col4 = st.columns(4)
col1.metric("Viajes intermunicipales", f"{int(flows_df['viajes'].sum()):,}".replace(",", "."))
col2.metric(
    "Pueblos dormitorio detectados",
    f"{int(munis_df['es_pueblo_dormitorio'].sum())} / {len(munis_df) - 1}",
)
col3.metric(
    "Flujo principal",
    f"{top_flows.iloc[0]['originName']} → {top_flows.iloc[0]['destName']}",
)
col4.metric(
    "Distancia media",
    f"{(flows_df['distanceKm'] * flows_df['viajes']).sum() / max(1, flows_df['viajes'].sum()):.1f} km",
)

# Mapa interactivo Folium
st.subheader(f"Mapa interactivo de flujos y pueblos dormitorio — {province_label} ({day_label})")
cap = munis_df[munis_df["isCapital"]].iloc[0]
fmap = folium.Map(location=[cap["lat"], cap["lng"]], zoom_start=10, tiles="OpenStreetMap")

max_v = max(1, int(top_flows["viajes"].max()))
for _, row in top_flows.iterrows():
    weight = 1.5 + (row["viajes"] / max_v) * 6.5
    folium.PolyLine(
        locations=[[row["originLat"], row["originLng"]], [row["destLat"], row["destLng"]]],
        color="#0079F2" if row["isToCapital"] else "#795EFF",
        weight=weight,
        opacity=0.72,
        tooltip=f"{row['originName']} → {row['destName']}: {int(row['viajes']):,} viajes ({row['distanceKm']} km)",
    ).add_to(fmap)

for _, m in munis_df.iterrows():
    color = "#A60808" if m["isCapital"] else ("#0079F2" if m["es_pueblo_dormitorio"] else "#64748b")
    folium.CircleMarker(
        location=[m["lat"], m["lng"]],
        radius=11 if m["isCapital"] else (8 if m["es_pueblo_dormitorio"] else 5),
        color=color,
        fill=True,
        fill_opacity=0.85,
        tooltip=(
            f"{m['name']} ({m['comarca']}) | "
            f"Dependencia capital: {m['dependencia_capital_pct']}% | "
            f"Salidas: {int(m[out_col]):,}"
        ),
    ).add_to(fmap)

st_folium(fmap, width=None, height=480)

# Gráficos Plotly
left, right = st.columns(2)
with left:
    st.subheader(f"Top {top_n} flujos intermunicipales")
    top_flows["ruta"] = top_flows["originName"] + " → " + top_flows["destName"]
    fig_flows = px.bar(
        top_flows.iloc[::-1],
        x="viajes",
        y="ruta",
        orientation="h",
        color="isToCapital",
        labels={"viajes": "Viajes diarios", "ruta": "Corredor OD", "isToCapital": "Hacia capital"},
    )
    st.plotly_chart(fig_flows, use_container_width=True)

with right:
    st.subheader("Perfil horario: Laborable vs. Festivo")
    hourly_df = pd.DataFrame(data["comparison"]["hourlyProfile"])
    fig_hourly = px.line(
        hourly_df,
        x="hour",
        y=["laborableTrips", "festivoTrips"],
        labels={"hour": "Hora", "value": "Viajes", "variable": "Tipo de día"},
    )
    st.plotly_chart(fig_hourly, use_container_width=True)

# Tabla de pueblos dormitorio y descarga CSV
st.subheader("Clasificación municipal y pueblos dormitorio")
display_cols = [
    "ineCode", "name", "comarca", "population",
    out_col, in_col, "dependencia_capital_pct", "workdayIndex", "es_pueblo_dormitorio",
]
export_df = munis_df[display_cols].sort_values("dependencia_capital_pct", ascending=False)
st.dataframe(export_df, use_container_width=True)

st.download_button(
    label="Descargar clasificación municipal (CSV)",
    data=export_df.to_csv(index=False).encode("utf-8"),
    file_name=f"pueblos_dormitorio_{province}_{day_type}.csv",
    mime="text/csv",
)
