import { useEffect, useRef, type ComponentType } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { VideoCanvas, VideoPausedContext, type VideoAspectRatio, useVideoPlayer } from '@/lib/video';
import { HookScene } from './scenes/HookScene';
import { MapScene } from './scenes/MapScene';
import { DependencyScene } from './scenes/DependencyScene';
import { DayScene } from './scenes/DayScene';
import { MethodScene } from './scenes/MethodScene';
import { LockupScene } from './scenes/LockupScene';
import { C } from './theme';

export const SCENE_DURATIONS = {
  hook: 4800,
  map: 4800,
  dependency: 6000,
  day: 7200,
  method: 3600,
  lockup: 3600,
};

const VIDEO_ASPECT_RATIO: VideoAspectRatio = '16:9';

const SCENE_COMPONENTS: Record<string, ComponentType> = {
  hook: HookScene, map: MapScene, dependency: DependencyScene, day: DayScene, method: MethodScene, lockup: LockupScene,
};

const SCENE_START_SEC: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let ms = 0;
  for (const [k, v] of Object.entries(SCENE_DURATIONS)) { out[k] = ms / 1000; ms += v; }
  return out;
})();

// Persistent background glow position per scene index (owned by VideoTemplate only).
const GLOW = [
  { x: '50%', y: '74%', c: C.ochre },
  { x: '62%', y: '52%', c: C.cobalt },
  { x: '70%', y: '45%', c: C.almagra },
  { x: '40%', y: '60%', c: C.cobalt },
  { x: '65%', y: '50%', c: C.sage },
  { x: '50%', y: '50%', c: C.ochre },
];

const AUDIO_SEEK_EPSILON_SEC = 0.18;

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  paused = false,
  muted = false,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  paused?: boolean;
  muted?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentSceneKey } = useVideoPlayer({ durations, loop, paused });
  useEffect(() => { onSceneChange?.(currentSceneKey); }, [currentSceneKey, onSceneChange]);
  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '');
  const sceneIndex = Math.max(0, Object.keys(SCENE_DURATIONS).indexOf(baseSceneKey));
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];
  const glow = GLOW[sceneIndex];

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSceneKeyRef = useRef<string | null>(null);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.5;
    if (paused) { audio.pause(); return; }
    if (lastSceneKeyRef.current !== currentSceneKey) {
      lastSceneKeyRef.current = currentSceneKey;
      const t = SCENE_START_SEC[baseSceneKey] ?? 0;
      if (Math.abs(audio.currentTime - t) > AUDIO_SEEK_EPSILON_SEC) audio.currentTime = t;
    }
    audio.play().catch(() => {});
  }, [currentSceneKey, baseSceneKey, muted, paused]);

  return (
    <VideoPausedContext.Provider value={paused}>
      <VideoCanvas aspectRatio={VIDEO_ASPECT_RATIO} style={{ backgroundColor: C.bg }}>
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(${C.border} 1px, transparent 1px), linear-gradient(90deg, ${C.border} 1px, transparent 1px)`,
          backgroundSize: '5vw 5vw', opacity: 0.35,
        }} />
        <motion.div className="absolute" style={{ width: '60vw', height: '60vw', borderRadius: '50%', translateX: '-50%', translateY: '-50%', filter: 'blur(80px)' }}
          animate={{ left: glow.x, top: glow.y, backgroundColor: glow.c, opacity: 0.16 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }} />
        <AnimatePresence mode="popLayout">
          {SceneComponent && <SceneComponent key={currentSceneKey} />}
        </AnimatePresence>
        <audio ref={audioRef} src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`} preload="auto" autoPlay muted={muted} />
      </VideoCanvas>
    </VideoPausedContext.Provider>
  );
}
