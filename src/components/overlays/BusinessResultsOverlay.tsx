import { useEffect, useState } from 'react';
import { RectButton } from '../ui/RectButton';
import { useGameStore } from '../../state/gameStore';
import { useBusinessStore } from '../../state/businessStore';
import { soundManager } from '../../audio/soundManager';
import { ALL_VISAS } from '../../data/visas';
import type { Rarity } from '../../data/types';

const REWARDS: Record<Rarity, { coins: number; paper: number; label: string }> = {
  simple: { coins: 50, paper: 2, label: 'простая' },
  rare: { coins: 100, paper: 3, label: 'редкая' },
  epic: { coins: 200, paper: 4, label: 'эпическая' },
  legendary: { coins: 400, paper: 6, label: 'легендарная' },
  collection: { coins: 800, paper: 8, label: 'коллекционная' },
};

const RARITY_ORDER: Record<Rarity, number> = { simple: 0, rare: 1, epic: 2, legendary: 3, collection: 4 };

export function BusinessResultsOverlay({ winnerId }: { winnerId: string }) {
  const setScreen = useGameStore(s => s.setScreen);
  const registerBusinessWin = useGameStore(s => s.registerBusinessWin);
  const addCoins = useGameStore(s => s.addCoins);
  const addPaper = useGameStore(s => s.addPaper);
  
  const players = useBusinessStore(s => s.players);
  const turnover = useBusinessStore(s => s.turnover);
  
  const isPlayerWinner = winnerId === 'player';
  const wonVs3 = players.length === 4;
  
  const player = players.find(p => p.id === 'player');
  const playedVisas = player?.visas || [];
  const closedVisas = player?.closedVisas || [];
  
  const [choiceMade, setChoiceMade] = useState(false);
  const [paperBonus] = useState(() => Math.floor(Math.random() * 6) + 1);
  
  useEffect(() => {
    if (isPlayerWinner) soundManager.win();
    else soundManager.lose();
  }, [isPlayerWinner]);
  
  // Определяем лучшую редкость среди сыгранных визиток
  const rarities = playedVisas.map(id => ALL_VISAS.find(v => v.id === id)?.rarity).filter(Boolean) as Rarity[];
  const bestRarity: Rarity = rarities.length > 0 
    ? rarities.reduce((best, r) => (RARITY_ORDER[r] > RARITY_ORDER[best] ? r : best), 'simple')
    : 'simple';
  const base = REWARDS[bestRarity];
  
  const turnoverBonus = Math.floor(turnover / 2);
  
  const handleChoice = (bonusType: 'turnover' | 'paper') => {
    setChoiceMade(true);
    registerBusinessWin({
      baseCoins: base.coins,
      basePaper: base.paper,
      bonusCoins: bonusType === 'turnover' ? turnoverBonus : 0,
      bonusPaper: bonusType === 'paper' ? paperBonus : 0,
      wonVs3,
      noPenalty: true,
      closedVisas,
      playedVisas,
    });
  };
  
  // --- ПОРАЖЕНИЕ ---
  if (!isPlayerWinner) {
    return (
      <div className="overlay-backdrop">
        <div className="overlay-paper" style={{ textAlign: 'center', padding: 60 }}>
          <h2 style={{ fontFamily: 'var(--font-typewriter)', fontSize: 32, color: 'var(--burned)' }}>
            Хорошая попытка, в другой раз получится!
          </h2>
          <div style={{ margin: '24px 0', fontSize: 16 }}>Утешительный приз: 30 монет + 1 бумага</div>
          <RectButton onClick={() => { addCoins(30); addPaper(1); setScreen('main-menu'); }}>В главное меню</RectButton>
        </div>
      </div>
    );
  }
  
  // --- ПОБЕДА ---
  return (
    <div className="overlay-backdrop">
      <div className="overlay-paper" style={{ border: '8px solid var(--gold)', textAlign: 'center', padding: 60 }}>
        <h2 style={{ fontFamily: 'var(--font-typewriter)', fontSize: 32, color: 'var(--burned)' }}>
          Победа!
        </h2>
        
        <div style={{ margin: '24px 0', fontSize: 16, fontFamily: 'var(--font-typewriter)' }}>
          <div>Базовая награда: <b>{base.coins} 🪙 + {base.paper} 📄</b></div>
          <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>(за {base.label} визитку)</div>
        </div>
        
        {!choiceMade ? (
          <div>
            <div style={{ fontSize: 16, margin: '20px 0', fontFamily: 'var(--font-typewriter)' }}>Выберите дополнительную награду:</div>
            <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
              <RectButton onClick={() => handleChoice('turnover')} style={{ padding: '16px 24px', minWidth: 180 }}>
                💰 {turnoverBonus} монет<br/>
                <span style={{ fontSize: 11, opacity: 0.7 }}>(половина оборота: {turnover})</span>
              </RectButton>
              <RectButton onClick={() => handleChoice('paper')} style={{ padding: '16px 24px', minWidth: 180 }}>
                📄 {paperBonus} бумаги<br/>
                <span style={{ fontSize: 11, opacity: 0.7 }}>(бросок кубика)</span>
              </RectButton>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 30 }}>
            <RectButton onClick={() => setScreen('main-menu')}>В главное меню</RectButton>
          </div>
        )}
      </div>
    </div>
  );
}