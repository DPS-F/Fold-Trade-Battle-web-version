import { motion } from 'framer-motion';
import { ALL_ACHIEVEMENTS } from '../../data/achievements';

export function AchievementsCutscene() {
  // Дублируем список для бесконечного скролла
  const list = [...ALL_ACHIEVEMENTS, ...ALL_ACHIEVEMENTS];

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', display: 'flex', justifyContent: 'center' }}>
      <motion.div
        animate={{ y: [0, -ALL_ACHIEVEMENTS.length * 90] }}
        transition={{ duration: 15, ease: 'linear', repeat: Infinity }}
        style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: '50vh' }}
      >
        {list.map((ach, i) => (
          <div key={i} style={{ 
            background: 'rgba(255,255,255,0.1)', border: '1px solid var(--gold)',
            padding: '16px 24px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 16,
            width: 400, color: 'var(--paper)'
          }}>
            <div style={{ fontSize: 30 }}>🏆</div>
            <div>
              <div style={{ fontFamily: 'var(--font-typewriter)', fontWeight: 'bold' }}>{ach.title}</div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>{ach.description}</div>
            </div>
          </div>
        ))}
      </motion.div>
      
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, #1a120b 0%, transparent 20%, transparent 80%, #1a120b 100%)', pointerEvents: 'none' }} />
      
      <h1 className="burned-title" style={{ position: 'absolute', top: '10%', color: 'var(--gold)', textShadow: '0 0 20px black' }}>
        100% СОВЕРШЕНСТВО
      </h1>
    </div>
  );
}