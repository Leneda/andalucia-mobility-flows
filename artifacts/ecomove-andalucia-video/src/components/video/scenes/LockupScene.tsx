import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import { C, F, ease } from '../theme';

export function LockupScene() {
  const [p, setP] = useState(0);
  useSceneTimer([
    { time: 900, callback: () => setP(1) },
    { time: 3200, callback: () => setP(2) },
  ]);
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }} animate={{ opacity: p >= 2 ? 0 : 1 }} transition={{ duration: 0.4 }} exit={{ opacity: 0 }}>
      <div className="flex items-center" style={{ gap: '1.6vw' }}>
        <motion.span style={{ width: '2.4vw', height: '2.4vw', borderRadius: '50% 0 50% 0', background: C.sage, display: 'inline-block' }}
          initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.3 }} />
        <motion.div style={{ fontFamily: F.display, fontWeight: 800, color: C.fg, fontSize: '8vw', lineHeight: 1 }}
          initial={{ opacity: 0, y: 40, letterSpacing: '0.08em' }} animate={{ opacity: 1, y: 0, letterSpacing: '-0.01em' }} transition={{ duration: 1, ease }}>
          EcoMove <span style={{ color: C.ochre }}>Andalucía</span>
        </motion.div>
      </div>
      <motion.div style={{ height: '0.4vw', width: '30vw', background: C.ochre, marginTop: '2vw', borderRadius: '0.2vw', transformOrigin: 'center' }}
        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: 0.2, ease }} />
      <motion.div style={{ fontFamily: F.body, color: C.muted, fontSize: '2vw', marginTop: '2vw', textAlign: 'center', maxWidth: '64vw' }}
        initial={{ opacity: 0, y: 16 }} animate={p >= 1 ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, ease }}>
        Mejores decisiones de transporte. Menos desplazamientos innecesarios.
      </motion.div>
    </motion.div>
  );
}
