#!/usr/bin/env python3
"""
Punto de entrada CLI del pipeline Python de Movilidad Intermunicipal (MITMA + DERA).
Ejecución:
    python3 pipeline/run_pipeline.py
"""

from pathlib import Path
from mitma_pipeline import run_full_pipeline


def main() -> None:
    repo_root = Path(__file__).resolve().parent.parent
    output_dir = repo_root / "artifacts" / "api-server" / "data"
    meta = run_full_pipeline(output_dir)
    print(f"Pipeline MITMA + DERA completado ({meta['generatedAt']})")
    print(f"Provincias: {', '.join(meta['provincesCovered'])}")
    print(f"Registros procesados: {meta['totalRecordsProcessed']}")
    print(f"Archivos generados en: {output_dir}")


if __name__ == "__main__":
    main()
