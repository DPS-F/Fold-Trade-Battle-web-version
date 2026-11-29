import { Overlay } from '../ui/Overlay';
import { RectButton } from '../ui/RectButton';
import { useGameStore } from '../../state/gameStore';
import { useBusinessStore } from '../../state/businessStore';
import { useEffect } from 'react';
import { soundManager } from '../../audio/soundManager';

export function BusinessResultsOverlay({ winnerId }: { winnerId: string }) {
  const setScreen = useGameStore(s => s.setScreen);
  const registerBusinessWin = useGameStore(s => s.registerBusinessWin);
  const players = useBusinessStore(s => s.players);
  
  const isPlayerWinner = winnerId === 'player';
  const wonVs3 = players.length === 4;
  
  const player = players.find(p => p.id === 'player');
  const playedVisas = player?.visas || [];
  const closedVisas = player?.closedVisas || [];
  const noPenalty = true; 

  useEffect(() => {
    if (isPlayerWinner) {
      soundManager.win();
      registerBusinessWin(1000, wonVs3, noPenalty, closedVisas, playedVisas); 
    } else {
      soundManager.lose();
    }
  }, [isPlayerWinner, registerBusinessWin, wonVs3, closedVisas, playedVisas]);

  return (
    <div className="overlay-backdrop">
      <div className="overlay-paper" style={{ border: isPlayerWinner ? '8px solid var(--gold)' : 'none', textAlign: 'center', padding: 60 }}>
        <h2 style={{ fontFamily: 'var(--font-typewriter)', fontSize: 32, color: 'var(--burned)' }}>
          {isPlayerWinner ? 'Победа!' : 'Хорошая попытка, в другой раз получится!'}
        </h2>
        {isPlayerWinner && <div style={{ margin: '24px 0', fontSize: 18, fontFamily: 'var(--font-typewriter)' }}>Награда: 100 обрезков + 1 бумага</div>}
        <div style={{ marginTop: 40 }}>
          <RectButton onClick={() => setScreen('main-menu')}>В главное меню</RectButton>
        </div>
      </div>
    </div>
  );
}