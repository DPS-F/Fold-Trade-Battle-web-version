import { motion } from 'framer-motion';
import { ALL_VISAS } from '../../data/visas';
import { LEVELS } from '../../data/progression';
import { useGameStore } from '../../state/gameStore';

export function TrueEndingCutscene() {
  const playerName = useGameStore(s => s.player.name);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#1a120b' }}>
      
      {/* Фон: летающие визитки */}
      {ALL_VISAS.map((visa, i) => (
        <motion.div
          key={visa.id}
          initial={{ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight, opacity: 0.1 }}
          animate={{ 
            y: [null, Math.random() * window.innerHeight],
            rotate: [0, 360]
          }}
          transition={{ duration: 20 + Math.random() * 10, repeat: Infinity, ease: 'linear' }}
          style={{ position: 'absolute', fontSize: 60, opacity: 0.1, color: 'var(--gold)' }}
        >
          📇
        </motion.div>
      ))}

      {/* Левая колонка: Уровни */}
      <motion.div
        initial={{ x: -200, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.5 }}
        style={{ position: 'absolute', left: '5%', top: '20%', display: 'flex', flexDirection: 'column', gap: 10 }}
      >
        {LEVELS.map(l => (
          <div key={l.level} style={{ color: l.isBoss ? '#ff6b6b' : 'var(--paper)', fontFamily: 'var(--font-typewriter)', display: 'flex', alignItems: 'center', gap: 8 }}>
            {l.isBoss ? '👑' : '✅'} Уровень {l.level}
          </div>
        ))}
      </motion.div>

      {/* Правая колонка: Достижения */}
      <motion.div
        initial={{ x: 200, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.5 }}
        style={{ position: 'absolute', right: '5%', top: '20%', display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'right' }}
      >
        {[1,2,3,4,5,6,7,8].map(i => (
          <div key={i} style={{ color: 'var(--gold)', fontFamily: 'var(--font-typewriter)' }}>🏆 Достижение {i} ✅</div>
        ))}
        <div style={{ color: 'var(--gold)', fontFamily: 'var(--font-typewriter)' }}>...и так далее!</div>
      </motion.div>

      {/* Центр: Документация и Финал */}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
        <motion.div
           initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 1, type: 'spring' }}
           style={{ fontSize: 100, filter: 'drop-shadow(0 0 30px var(--gold))' }}
        >
          📖
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2 }}
          className="burned-title" style={{ color: 'var(--gold)', fontSize: 48, textAlign: 'center', marginTop: 20 }}
        >
          СПАСИБО, {playerName.toUpperCase()}!
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3 }}
          style={{ color: 'var(--paper)', fontFamily: 'var(--font-hand)', fontSize: 24, textAlign: 'center', maxWidth: 600, marginTop: 16 }}
        >
          Вы прошли игру на 100%. Сделайте скриншот этого момента и поделитесь им в соц-сетях с хештегом <b>#FoldTradeBattle</b>!
        </motion.p>
      </div>
    </div>
  );
}