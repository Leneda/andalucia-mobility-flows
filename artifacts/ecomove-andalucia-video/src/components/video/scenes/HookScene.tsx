import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import { C, F, ease } from '../theme';

const WORDS = ['Cada', 'día,', 'Andalucía', 'se', 'mueve.'];
const KICKER = 'OBSERVATORIO DE MOVILIDAD SOSTENIBLE · ANDALUCÍA';

export function HookScene() {
  const [p, setP] = useState(0);
  useSceneTimer([
    { time: 300, callback: () => setP(1) },
    { time: 1400, callback: () => setP(2) },
    { time: 3200, callback: () => setP(3) },
  ]);
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.4, filter: 'blur(10px)', transition: { duration: 0.6, ease } }}>
      <motion.div style={{ fontFamily: F.mono, color: C.ochre, fontSize: '1.4vw', letterSpacing: '0.3em' }}
        initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={p >= 1 ? { clipPath: 'inset(0 0% 0 0)' } : {}}
        transition={{ duration: 1.1, ease: 'linear' }}>{KICKER}</motion.div>
      <motion.h1 className="flex flex-wrap justify-center" style={{ fontFamily: F.display, fontWeight: 800, color: C.fg, fontSize: '7.4vw', lineHeight: 1.05, marginTop: '2.5vw', gap: '0 1.8vw', maxWidth: '80vw' }}
        animate={p >= 3 ? { scale: 1.06, opacity: 0.85 } : { scale: 1, opacity: 1 }} transition={{ duration: 1.6, ease }}>
        {WORDS.map((w, i) => (
          <span key={i} style={{ overflow: 'hidden', display: 'inline-block', paddingBottom: '0.6vw' }}>
            <motion.span style={{ display: 'inline-block', color: w === 'Andalucía' ? C.ochre : C.fg }}
              initial={{ y: '110%' }} animate={p >= 2 ? { y: '0%' } : {}} transition={{ duration: 0.7, delay: i * 0.12, ease }}>{w}</motion.span>
          </span>
        ))}
      </motion.h1>
      <motion.div style={{ position: 'absolute', left: 0, top: '74%', height: '0.35vw', width: '100%', background: C.ochre, transformOrigin: 'left' }}
        initial={{ scaleX: 0 }} animate={{ scaleX: p >= 3 ? 1 : 0.55 }} transition={{ duration: p >= 3 ? 1.4 : 2.6, ease }} />
    </motion.div>
  );
}
