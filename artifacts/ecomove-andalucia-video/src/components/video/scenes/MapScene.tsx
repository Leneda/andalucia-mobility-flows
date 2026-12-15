import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSceneTimer } from '@/lib/video';
import { C, F, ease } from '../theme';

const CAP = { x: 1000, y: 470 };
const NODES = [
  [640, 260, 3], [760, 180, 2], [900, 150, 4], [1120, 190, 2], [1300, 260, 3], [1420, 400, 2],
  [1380, 600, 4], [1240, 740, 3], [1060, 790, 2], [860, 760, 5], [700, 640, 3], [600, 470, 4],
  [820, 380, 6], [1180, 380, 5], [1150, 580, 6], [860, 580, 7],
];

function arc(x: number, y: number) {
  const mx = (x + CAP.x) / 2, my = (y + CAP.y) / 2;
  const dx = CAP.x - x, dy = CAP.y - y;
  return `M${x},${y} Q${mx - dy * 0.25},${my + dx * 0.25} ${CAP.x},${CAP.y}`;
}

export function MapScene() {
  const [p, setP] = useState(0);
  useSceneTimer([
    { time: 200, callback: () => setP(1) },
    { time: 800, callback: () => setP(2) },
    { time: 2200, callback: () => setP(3) },
    { time: 3600, callback: () => setP(4) },
  ]);
  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, ease }} exit={{ opacity: 0, transition: { duration: 0.5 } }}>
      <motion.svg viewBox="0 0 1600 900" className="absolute inset-0 w-full h-full"
        style={{ transformOrigin: '62.5% 52%' }} animate={{ scale: p >= 4 ? 1.18 : 1 }} transition={{ duration: 1.4, ease }}>
        {NODES.map(([x, y, w], i) => (
          <motion.path key={'a' + i} d={arc(x, y)} fill="none" stroke={w >= 5 ? C.cobalt : C.ochre} strokeWidth={w * 1.6} strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }} animate={p >= 2 ? { pathLength: 1, opacity: 0.85 } : {}}
            transition={{ duration: 1.1, delay: i * 0.08, ease }} />
        ))}
        {NODES.map(([x, y, w], i) => (
          <motion.circle key={'n' + i} cx={x} cy={y} r={6 + w * 1.5} fill={C.card} stroke={C.fg} strokeWidth={2}
            initial={{ scale: 0 }} animate={p >= 1 ? { scale: 1 } : {}} style={{ transformOrigin: `${x}px ${y}px` }}
            transition={{ type: 'spring', stiffness: 260, damping: 18, delay: i * 0.03 }} />
        ))}
        {[0, 1, 2].map((k) => (
          <motion.circle key={'r' + k} cx={CAP.x} cy={CAP.y} r={30} fill="none" stroke={C.cobalt} strokeWidth={3}
            initial={{ scale: 1, opacity: 0 }} animate={p >= 3 ? { scale: [1, 4], opacity: [0.8, 0] } : {}}
            style={{ transformOrigin: `${CAP.x}px ${CAP.y}px` }}
            transition={{ duration: 1.6, delay: k * 0.45, repeat: 1, ease: 'easeOut' }} />
        ))}
        <motion.circle cx={CAP.x} cy={CAP.y} r={30} fill={C.cobaltDeep} stroke={C.cobalt} strokeWidth={4}
          initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ transformOrigin: `${CAP.x}px ${CAP.y}px` }} transition={{ duration: 0.6, ease }} />
        <text x={CAP.x} y={CAP.y + 74} textAnchor="middle" fill={C.fg} style={{ fontFamily: F.display, fontWeight: 700, fontSize: 40 }}>Sevilla</text>
      </motion.svg>
      <div className="absolute" style={{ left: '5vw', top: '7vw', maxWidth: '30vw' }}>
        <motion.div style={{ fontFamily: F.mono, color: C.cobalt, fontSize: '1.3vw', letterSpacing: '0.2em' }}
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4, duration: 0.6, ease }}>MITMA · ORIGEN–DESTINO</motion.div>
        <motion.div style={{ fontFamily: F.display, fontWeight: 800, color: C.fg, fontSize: '4.6vw', lineHeight: 1.02, marginTop: '1vw' }}
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.8, ease }}>Miles de viajes convergen en la capital</motion.div>
        <motion.div style={{ fontFamily: F.body, color: C.muted, fontSize: '1.6vw', marginTop: '1.4vw' }}
          initial={{ opacity: 0 }} animate={p >= 3 ? { opacity: 1 } : {}} transition={{ duration: 0.6 }}>Grosor proporcional al volumen de viajes diarios.</motion.div>
      </div>
    </motion.div>
  );
}
