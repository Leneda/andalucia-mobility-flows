import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import { C, F, ease } from '../theme';

const PLATES = [
  { tag: '01', label: 'MITMA', sub: 'Estudio de Movilidad · flujos diarios', c: C.cobalt },
  { tag: '02', label: 'DERA · IECA', sub: 'Cartografía municipal', c: C.sage },
  { tag: '03', label: 'Pipeline Python', sub: 'Limpieza, cruce y métricas', c: C.ochre },
];

export function MethodScene() {
  const [p, setP] = useState(0);
  useSceneTimer([{ time: 2300, callback: () => setP(1) }]);
  return (
    <motion.div className="absolute inset-0 flex items-center justify-center" style={{ gap: '5vw' }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ scaleY: 0, opacity: 0, transition: { duration: 0.5, ease } }}>
      <div style={{ width: '28vw' }}>
        <div style={{ fontFamily: F.mono, color: C.sage, fontSize: '1.3vw', letterSpacing: '0.2em' }}>FUENTES DE DATOS</div>
        <div style={{ fontFamily: F.display, fontWeight: 800, color: C.fg, fontSize: '4.6vw', lineHeight: 1.02, marginTop: '1vw' }}>Datos abiertos, un solo mapa.</div>
        <motion.div style={{ fontFamily: F.body, color: C.muted, fontSize: '1.7vw', marginTop: '1.4vw' }}
          initial={{ opacity: 0 }} animate={p >= 1 ? { opacity: 1 } : {}}>Sevilla · Málaga</motion.div>
      </div>
      <div className="flex flex-col" style={{ width: '44vw', perspective: '1200px' }}>
        {PLATES.map((pl, i) => (
          <motion.div key={pl.tag} className="flex items-center"
            style={{ background: C.card, border: `1px solid ${C.border}`, borderLeft: `0.5vw solid ${pl.c}`, borderRadius: '0.8vw', padding: '1.6vw 2vw', gap: '1.6vw', transformStyle: 'preserve-3d' }}
            initial={{ opacity: 0, y: 80, rotateX: 50 }}
            animate={{ opacity: 1, y: p >= 1 ? -i * 0.6 * 16 : 0, rotateX: p >= 1 ? 18 : 0, marginTop: i === 0 ? 0 : p >= 1 ? '-1.2vw' : '1.2vw' }}
            transition={{ duration: 0.7, delay: p >= 1 ? 0 : 0.15 + i * 0.25, ease }}>
            <span style={{ fontFamily: F.mono, color: pl.c, fontSize: '1.6vw', fontWeight: 600 }}>{pl.tag}</span>
            <div>
              <div style={{ fontFamily: F.display, fontWeight: 700, color: C.fg, fontSize: '2.4vw' }}>{pl.label}</div>
              <div style={{ fontFamily: F.body, color: C.muted, fontSize: '1.4vw' }}>{pl.sub}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
