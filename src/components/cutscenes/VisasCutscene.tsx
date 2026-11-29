import { motion } from 'framer-motion';
import { ALL_VISAS } from '../../data/visas';

export function VisasCutscene() {
  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      {ALL_VISAS.map((visa, i) => {
        const angle = (i / ALL_VISAS.length) * Math.PI * 2;
        const distance = 200 + Math.random() * 200;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        return (
          <motion.div
            key={visa.id}
            initial={{ x: '50vw', y: '50vh', scale: 0, rotate: 0 }}
            animate={{ 
              x: `calc(50vw + ${x}px)`, 
              y: `calc(50vh + ${y}px)`, 
              scale: 1.5, 
              rotate: Math.random() * 360 
            }}
            transition={{ delay: i * 0.1, type: 'spring', damping: 15, stiffness: 100 }}
            style={{
              position: 'absolute', width: 120, height: 180,
              background: 'var(--paper)', border: '2px solid var(--burned)', borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-typewriter)', fontSize: 14, textAlign: 'center', padding: 10,
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}
          >
            {visa.name}
          </motion.div>
        );
      })}
      
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2 }}
        style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', zIndex: 10 }}
      >
        <h1 className="burned-title" style={{ color: 'var(--gold)', fontSize: 48, textShadow: '0 0 20px black' }}>КОЛЛЕКЦИЯ СОБРАНА</h1>
      </motion.div>
    </div>
  );
}