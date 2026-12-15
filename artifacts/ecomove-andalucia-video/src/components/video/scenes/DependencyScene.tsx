import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import { C, F, ease } from '../theme';

const BARS = [72, 64, 58, 49, 43, 34, 26];
const TH = 40;

export function DependencyScene() {
  const [p, setP] = useState(0);
  useSceneTimer([
    { time: 300, callback: () => setP(1) },
    { time: 1200, callback: () => setP(2) },
    { time: 2400, callback: () => setP(3) },
    { time: 3400, callback: () => setP(4) },
  ]);
  return (
    <motion.div className="absolute inset-0 flex items-center" style={{ padding: '0 6vw', gap: '5vw' }}
      initial={{ clipPath: 'circle(0% at 62% 52%)' }} animate={{ clipPath: 'circle(150% at 62% 52%)' }}
      transition={{ duration: 0.9, ease }} exit={{ x: '-30vw', opacity: 0, transition: { duration: 0.6, ease } }}>
      <div style={{ width: '34vw' }}>
        <div style={{ fontFamily: F.mono, color: C.almagra, fontSize: '1.3vw', letterSpacing: '0.2em' }}>DEPENDENCIA DE LA CAPITAL</div>
        <div style={{ fontFamily: F.display, fontWeight: 800, color: C.fg, fontSize: '5vw', lineHeight: 1.02, marginTop: '1vw' }}>
          ¿Quién depende de la capital?
        </div>
        <motion.div style={{ fontFamily: F.body, color: C.fg, fontSize: '1.9vw', marginTop: '2vw', borderLeft: `0.3vw solid ${C.almagra}`, paddingLeft: '1.2vw' }}
          initial={{ opacity: 0, y: 20 }} animate={p >= 4 ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, ease }}>
          Alta dependencia → más coche, más CO₂.
        </motion.div>
      </div>
      <div className="relative flex-1 flex flex-col" style={{ gap: '1.5vw' }}>
        {BARS.map((v, i) => (
          <div key={i} className="relative" style={{ height: '3.4vw', background: C.card, borderRadius: '0.4vw', overflow: 'hidden' }}>
            <motion.div style={{ height: '100%', width: v + '%', transformOrigin: 'left', borderRadius: '0.4vw' }}
              initial={{ scaleX: 0, backgroundColor: C.cobalt }}
              animate={{ scaleX: p >= 1 ? 1 : 0, backgroundColor: p >= 3 && v > TH ? C.almagra : C.cobalt }}
              transition={{ scaleX: { duration: 0.9, delay: i * 0.08, ease }, backgroundColor: { duration: 0.4, delay: i * 0.06 } }} />
            <motion.span className="absolute" style={{ right: '1vw', top: '50%', translateY: '-50%', fontFamily: F.mono, fontSize: '1.5vw', fontWeight: 600, color: v > TH && p >= 3 ? C.almagra : C.muted }}
              initial={{ opacity: 0 }} animate={p >= 1 ? { opacity: 1 } : {}} transition={{ delay: 0.6 + i * 0.08 }}>{v}%</motion.span>
          </div>
        ))}
        <motion.div className="absolute" style={{ left: TH + '%', top: '-2vw', bottom: '-1vw', width: '0.2vw', background: C.fg, transformOrigin: 'top' }}
          initial={{ scaleY: 0 }} animate={p >= 2 ? { scaleY: 1 } : {}} transition={{ duration: 0.7, ease }} />
        <motion.div className="absolute" style={{ left: TH + '%', top: '-4.6vw', fontFamily: F.mono, color: C.fg, fontSize: '1.4vw', translateX: '-50%' }}
          initial={{ opacity: 0 }} animate={p >= 2 ? { opacity: 1 } : {}}>umbral {TH}%</motion.div>
      </div>
    </motion.div>
  );
}
