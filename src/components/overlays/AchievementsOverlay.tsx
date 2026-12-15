import { Overlay } from '../ui/Overlay';
import { useGameStore } from '../../state/gameStore';
import { ALL_ACHIEVEMENTS } from '../../data/achievements';

export function AchievementsOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const player = useGameStore(s => s.player);

  const getProgress = (id: string) => {
    switch(id) {
      case 'collector_1': return { cur: player.visasOwned.length, max: 3 };
      case 'collector_2': return { cur: player.visasOwned.length, max: 5 };
      case 'collector_3': return { cur: player.visasOwned.length, max: 8 };
      case 'business_10': return { cur: player.businessWins, max: 10 };
      case 'business_25': return { cur: player.businessWins, max: 25 };
      case 'battle_10': return { cur: player.battleWins, max: 10 };
      case 'battle_25': return { cur: player.battleWins, max: 25 };
      case 'pinball_10': return { cur: player.pinballPockets, max: 10 };
      case 'pinball_50': return { cur: player.pinballPockets, max: 50 };
      case 'pinball_100': return { cur: player.pinballPockets, max: 100 };
      case 'rich_man': return { cur: player.coins, max: 1000 };
      case 'rich_2000': return { cur: player.coins, max: 2000 };
      case 'master_craftsman': return { cur: player.shipsFolded, max: 20 };
      case 'wheel_master': return { cur: player.wheelSpins, max: 10 };
      case 'daily_3': return { cur: player.totalDailyClaims, max: 3 };
      case 'daily_7': return { cur: player.totalDailyClaims, max: 7 };
      case 'daily_14': return { cur: player.totalDailyClaims, max: 14 };
      case 'pinball_252': return { cur: player.pinballPockets, max: 252 };
      default: return null;
    }
  };

  return (
    <Overlay open={open} title="Достижения" onClose={onClose} width={600}>
      <div style={{ display: 'grid', gap: 12 }}>
        {ALL_ACHIEVEMENTS.map(ach => {
          const isUnlocked = player.achievements.includes(ach.id);
          const prog = getProgress(ach.id);
          
          return (
            <div key={ach.id} style={{ 
              padding: 16, display: 'flex', gap: 16, alignItems: 'center',
              background: isUnlocked ? 'rgba(201, 162, 39, 0.15)' : 'rgba(255,255,255,0.4)', 
              border: `1px solid ${isUnlocked ? 'var(--gold)' : 'var(--paper-edge)'}`, borderRadius: 4 
            }}>
              <div style={{ fontSize: 32, filter: isUnlocked ? 'none' : 'grayscale(1)' }}>
                {isUnlocked ? '🏆' : '🔒'}
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 4px', fontFamily: 'var(--font-typewriter)' }}>{ach.title}</h4>
                <div style={{ fontSize: 12, opacity: 0.7 }}>{ach.description}</div>
                
                {/* ПРОГРЕСС БАР */}
                {prog && !isUnlocked && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 2 }}>
                      <span>Прогресс</span>
                      <span>{Math.min(prog.cur, prog.max)} / {prog.max}</span>
                    </div>
                    <div style={{ height: 6, background: '#ccc', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.min(100, (prog.cur / prog.max) * 100)}%`, background: 'var(--accent-blue)' }} />
                    </div>
                  </div>
                )}
              </div>
              {!isUnlocked && <div style={{ fontSize: 11, opacity: 0.5, textAlign: 'right' }}>Награда:<br/>{ach.rewardCoins} 🪙 {ach.rewardDiamonds ? `+ ${ach.rewardDiamonds} 💎` : ''}</div>}
            </div>
          );
        })}
      </div>
    </Overlay>
  );
}