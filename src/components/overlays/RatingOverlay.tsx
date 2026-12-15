import { useEffect, useState } from 'react';
import { Overlay } from '../ui/Overlay';
import { useGameStore, computeScoreFromPlayer, computePlayerHash } from '../../state/gameStore';
import { RectButton } from '../ui/RectButton';

const REPO_URL = 'https://github.com/DPS-F/Fold-Trade-Battle-web-version';

export function RatingOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const player = useGameStore(s => s.player);
  const exportForLeaderboard = useGameStore(s => s.exportForLeaderboard);
  const computeScore = useGameStore(s => s.computeScore);
  
  const [leaderboard, setLeaderboard] = useState<{name: string, score: number, verified: boolean}[]>([]);
  const [loading, setLoading] = useState(false);

  const totalScore = computeScore();

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(`https://api.github.com/repos/DPS-F/Fold-Trade-Battle-web-version/issues?state=all&per_page=100`);
      const data = await res.json();
      
      const scores = data
        .filter((issue: any) => issue.title.startsWith('[SCORE]'))
        .map((issue: any) => {
          // Пытаемся распарсить save из тела
          const saveMatch = issue.body?.match(/SAVE_BASE64:(\S+)/);
          if (!saveMatch) {
            // Нет save → невалидная заявка, исключаем
            return null;
          }
          
          try {
            const decoded = atob(saveMatch[1]);
            const save = JSON.parse(decoded);
            
            if (!save.player || !save.hash) return null;
            
            // Проверяем хэш
            const expectedHash = computePlayerHash(save.player);
            if (expectedHash !== save.hash) {
              // Save был изменён или хэш не совпал
              return null;
            }
            
            // Пересчитываем счёт из save (не доверяем заявленному)
            const computedScore = computeScoreFromPlayer(save.player);
            
            return { 
              name: save.player.name || 'Игрок', 
              score: computedScore,
              verified: true
            };
          } catch {
            return null;
          }
        })
        .filter(Boolean)
        .sort((a: any, b: any) => b.score - a.score);

      setLeaderboard(scores);
    } catch (e) {
      console.error('Не удалось загрузить рейтинг', e);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (open) fetchLeaderboard();
  }, [open]);

  const handleSubmit = () => {
    if (player._tampered) {
      alert('⚠️ Ваше сохранение было изменено. Отправка в рейтинг недоступна.');
      return;
    }
    
    const saveBase64 = exportForLeaderboard();
    const title = encodeURIComponent(`[SCORE] ${totalScore} - ${player.name}`);
    const body = encodeURIComponent(
      `Мой рейтинг в Fold, Trade & Battle:\n\n` +
      `- Квесты: ${player.totalQuestsCompleted}\n` +
      `- Бизнес-победы: ${player.businessWins}\n` +
      `- Бои: ${player.battleWins}\n` +
      `- Концовки: ${player.endings.length}\n\n` +
      `**Итого: ${totalScore} очков**\n\n` +
      `(Служебная строка для валидации рейтинга, не удаляйте её!)\n` +
      `SAVE_BASE64:${saveBase64}`
    );
    window.open(`${REPO_URL}/issues/new?title=${title}&body=${body}`, '_blank');
  };

  return (
    <Overlay open={open} title="Зал Славы" onClose={onClose} width={650}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <div style={{ fontFamily: 'var(--font-typewriter)', fontSize: 24, color: 'var(--burned)' }}>
          Ваш рейтинг: {totalScore} очков
        </div>
        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 8 }}>
          Квесты: {player.totalQuestsCompleted} · Бизнес: {player.businessWins * 2} · Бои: {Math.floor(player.battleWins / 4)} · Концовки: {player.endings.filter(e => e !== 'true_ending').length * 52 + (player.endings.includes('true_ending') ? 67 : 0)}
        </div>
        
        {player._tampered ? (
          <div style={{ marginTop: 16, padding: 12, background: 'rgba(180, 40, 40, 0.15)', border: '1px solid #b42828', borderRadius: 4, fontSize: 12 }}>
            ⚠️ Обнаружена модификация сохранения. Отправка в рейтинг недоступна.
          </div>
        ) : (
          <>
            <RectButton onClick={handleSubmit} style={{ marginTop: 16, background: 'var(--gold)', color: 'var(--burned)', fontWeight: 'bold' }}>
              Выложить прогресс на GitHub
            </RectButton>
            <div style={{ fontSize: 10, opacity: 0.5, marginTop: 8, maxWidth: 400, margin: '8px auto 0' }}>
              Откроется страница GitHub. Нажмите "Submit new issue", чтобы игра засчитала ваш рейтинг. Рейтинг будет проверен по вашим игровым данным.
            </div>
          </>
        )}
      </div>

      <div style={{ background: 'rgba(255,255,255,0.5)', border: '1px solid var(--paper-edge)', borderRadius: 4, padding: 16 }}>
        <h3 style={{ fontFamily: 'var(--font-typewriter)', marginTop: 0, textAlign: 'center' }}>Топ честных игроков</h3>
        {loading ? (
          <div style={{ textAlign: 'center', opacity: 0.6 }}>Загрузка...</div>
        ) : leaderboard.length === 0 ? (
          <div style={{ textAlign: 'center', opacity: 0.6, padding: 20 }}>
            Пока никто не выложил рейтинг.<br/>
            <span style={{ fontSize: 11 }}>Рейтинг валидируется автоматически — подделать нельзя!</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {leaderboard.map((entry, idx) => (
              <div key={idx} style={{ 
                display: 'flex', justifyContent: 'space-between', padding: '8px 12px', 
                background: idx === 0 ? 'rgba(201, 162, 39, 0.2)' : 'rgba(0,0,0,0.05)',
                borderRadius: 4, fontWeight: idx === 0 ? 'bold' : 'normal'
              }}>
                <div>{idx + 1}. {entry.name} {entry.verified && '✓'}</div>
                <div style={{ color: 'var(--accent-blue)' }}>{entry.score} очков</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Overlay>
  );
}