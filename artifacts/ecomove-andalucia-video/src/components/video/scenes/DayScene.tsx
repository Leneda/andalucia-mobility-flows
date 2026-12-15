import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import { C, F, ease } from '../theme';

const LAB = [4, 3, 3, 5, 14, 46, 88, 70, 48, 40, 42, 50, 56, 48, 52, 66, 84, 72, 50, 36, 24, 16, 10, 6];
const FES = [8, 5, 4, 3, 4, 8, 14, 22, 32, 42, 50, 54, 52, 46, 42, 44, 48, 46, 42, 36, 28, 20, 14, 10];

function path(v: number[], close: boolean) {
  const pts = v.map((y, i) => [40 + i * (1520 / 23), 640 - y * 5.6]);
  let d = 'M' + pts.map((q) => q.join(',')).join(' L');
  if (close) d += ' L1560,640 L40,640 Z';
  return d;
}

export function DayScene() {
  const [p, setP] = useState(0);
  useSceneTimer([
    { time: 400, callback: () => setP(1) },
    { time: 1400, callback: () => setP(2) },
    { time: 2600, callback: () => setP(3) },
    { time: 4000, callback: () => setP(4) },
    { time: 6500, callback: () => setP(5) },
  ]);
  const lab = p < 3 || p >= 4;
  return (
    <motion.div className="absolute inset-0" initial={{ x: '40vw', opacity: 0 }} animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease }} exit={{ scaleY: 0.02, opacity: 0, transition: { duration: 0.5, ease } }}>
      <div className="absolute flex items-center" style={{ left: '6vw', top: '5vw', gap: '2vw' }}>
        <div style={{ fontFamily: F.mono, color: C.muted, fontSize: '1.3vw', letterSpacing: '0.2em' }}>PERFIL HORARIO</div>
        <div className="flex" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '0.6vw', padding: '0.3vw' }}>
          {[['Laborable', C.cobalt, lab], ['Festivo', C.ochre, !lab]].map(([l, c, on]) => (
            <motion.div key={l as string} style={{ fontFamily: F.body, fontWeight: 600, fontSize: '1.5vw', padding: '0.5vw 1.4vw', borderRadius: '0.4vw' }}
              animate={{ backgroundColor: on ? (c as string) : 'rgba(0,0,0,0)', color: on ? C.bg : C.muted }} transition={{ duration: 0.4 }}>{l as string}</motion.div>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 1600 700" className="absolute w-full" style={{ left: 0, top: '10vw', height: '38vw' }}>
        {[0, 1, 2, 3].map((k) => <line key={k} x1={40} x2={1560} y1={640 - k * 160} y2={640 - k * 160} stroke={C.border} strokeWidth={2} />)}
        <motion.path d={path(LAB, true)} fill={C.cobalt} initial={{ opacity: 0 }} animate={{ opacity: p >= 1 ? (lab ? 0.25 : 0.08) : 0 }} transition={{ duration: 0.8 }} />
        <motion.path d={path(LAB, false)} fill="none" stroke={C.cobalt} strokeWidth={6} strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: p >= 1 ? 1 : 0, opacity: lab ? 1 : 0.35 }} transition={{ duration: 1.4, ease }} />
        <motion.path d={path(FES, true)} fill={C.ochre} initial={{ opacity: 0 }} animate={{ opacity: p >= 2 ? (lab ? 0.08 : 0.3) : 0 }} transition={{ duration: 0.8 }} />
        <motion.path d={path(FES, false)} fill="none" stroke={C.ochre} strokeWidth={6} strokeLinejoin="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: p >= 2 ? 1 : 0, opacity: lab && p >= 4 ? 0.6 : 1 }} transition={{ duration: 1.4, ease }} />
        {['00h', '06h', '12h', '18h', '23h'].map((t, i) => (
          <text key={t} x={40 + i * 380} y={685} textAnchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'} fill={C.muted} style={{ fontFamily: F.mono, fontSize: 26 }}>{t}</text>
        ))}
      </svg>
      <motion.div className="absolute" style={{ left: '6vw', bottom: '4vw', fontFamily: F.display, fontWeight: 800, color: C.fg, fontSize: '4.4vw', lineHeight: 1.05 }}
        initial={{ opacity: 0, y: 30 }} animate={p >= 4 ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, ease }}>
        La movilidad cambia con <span style={{ color: C.ochre }}>el calendario.</span>
      </motion.div>
    </motion.div>
  );
}
