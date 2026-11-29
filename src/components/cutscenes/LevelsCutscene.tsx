import { motion } from 'framer-motion';
import { LEVELS } from '../../data/progression';

export function LevelsCutscene() {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <h2 className="burned-title" style={{ color: 'var(--gold)', marginBottom: 40 }}>Ваш Путь</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, justifyContent: 'center', maxWidth: 800 }}>
        {LEVELS.map((lvl, i) => (
          <motion.div
            key={lvl.level}
            initial={{ opacity: 0, scale: 0, rotate: -45 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ delay: i * 0.2, type: 'spring', stiffness: 200 }}
            style={{
              width: 80, height: 80, borderRadius: '50%',
              background: lvl.isBoss ? 'linear-gradient(135deg, #6b2737, #3a2318)' : 'linear-gradient(135deg, #c9a227, #8b5e3c)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-typewriter)', fontSize: 24, color: 'white',
              boxShadow: lvl.isBoss ? '0 0 30px #6b2737' : '0 0 20px #c9a227',
              border: '2px solid white', position: 'relative'
            }}
          >
            {lvl.level}
            {lvl.isBoss && (
              <motion.div
                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                style={{ position: 'absolute', top: -20, fontSize: 30 }}
              >
                👑
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3 }}
        style={{ color: 'var(--paper)', fontFamily: 'var(--font-hand)', fontSize: 32, marginTop: 40 }}
      >
        Вы покорили все вершины!
      </motion.p>
    </div>
  );
}