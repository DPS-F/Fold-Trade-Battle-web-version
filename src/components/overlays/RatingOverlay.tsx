import { useEffect, useState } from 'react';
import { Overlay } from '../ui/Overlay';
import { useGameStore, computeScoreFromPlayer, computePlayerHash, fromBase64 } from '../../state/gameStore';
import { RectButton } from '../ui/RectButton';
import { soundManager } from '../../audio/soundManager';

const REPO_URL = 'https://github.com/DPS-F/Fold-Trade-Battle-web-version';

export function RatingOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const player = useGameStore(s => s.player);
  const exportForLeaderboard = useGameStore(s => s.exportForLeaderboard);
  const computeScore = useGameStore(s => s.computeScore);
  
  const [leaderboard, setLeaderboard] = useState<{name: string, score: number, verified: boolean}[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualBody, setManualBody] = useState('');

  const totalScore = computeScore();

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(`https://api.github.com/repos/DPS-F/Fold-Trade-Battle-web-version/issues?state=all&per_page=100`);
      const data = await res.json();
      
      const scores = data
        .filter((issue: any) => issue.title.startsWith('[SCORE]'))
        .map((issue: any) => {
          const saveMatch = issue.body?.match(/SAVE_BASE64:(\S+)/);
          if (!saveMatch) return null;
          
          try {
            const decoded = fromBase64(saveMatch[1]);
            const save = JSON.parse(decoded);
            
            if (!save.player || !save.hash) return null;
            
            const expectedHash = computePlayerHash(save.player);
            if (expectedHash !== save.hash) return null;
            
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
    if (open) {
      fetchLeaderboard();
      setSubmitted(false);
      setManualMode(false);
    }
  }, [open]);

  const handleSubmit = async () => {
    if (player._tampered) {
      alert('⚠️ Ваше сохранение было изменено. Отправка в рейтинг недоступна.');
      return;
    }
    
    // Отдельный try/catch для экспорта — самая частая точка отказа
    let saveBase64: string;
    try {
      saveBase64 = exportForLeaderboard();
    } catch (e) {
      console.error('exportForLeaderboard failed:', e);
      alert('Ошибка кодирования сохранения: ' + (e instanceof Error ? e.message : String(e)));
      return;
    }
    
    try {
      const body = 
        `Мой рейтинг в Fold, Trade & Battle:\n\n` +
        `- Квесты: ${player.totalQuestsCompleted}\n` +
        `- Бизнес-победы: ${player.businessWins}\n` +
        `- Бои: ${player.battleWins}\n` +
        `- Концовки: ${player.endings.length}\n\n` +
        `**Итого: ${totalScore} очков**\n\n` +
        `(Служебная строка для валидации рейтинга, не удаляйте её!)\n` +
        `SAVE_BASE64:${saveBase64}`;
      
      const title = `[SCORE] ${totalScore} - ${player.name}`;
      
      let copied = false;
      try {
        await navigator.clipboard.writeText(body);
        copied = true;
      } catch (clipErr) {
        console.warn('Clipboard write failed:', clipErr);
        copied = false;
      }
      
      if (copied) {
        const url = `${REPO_URL}/issues/new?title=${encodeURIComponent(title)}`;
        window.open(url, '_blank', 'noopener');
        
        setSubmitted(true);
        setManualBody(body);
        soundManager.stamp();
        
        setTimeout(() => {
          alert(
            '✅ Текст рейтинга скопирован в буфер обмена!\n\n' +
            'Что делать дальше:\n' +
            '1. На открывшейся странице GitHub вставьте текст в поле "Leave a comment" (Ctrl+V).\n' +
            '2. Нажмите зелёную кнопку "Submit new issue".\n' +
            '3. Вернитесь в игру и подождите минуту — ваша запись появится в рейтинге.'
          );
        }, 300);
      } else {
        setManualBody(body);
        setManualMode(true);
        setSubmitted(true);
      }
    } catch (e) {
      console.error('Ошибка при отправке:', e);
      alert('Не удалось подготовить рейтинг.\nОшибка: ' + (e instanceof Error ? e.message : String(e)));
    }
  };

  const handleCopyManual = async () => {
    try {
      await navigator.clipboard.writeText(manualBody);
      alert('Текст скопирован в буфер обмена! Вставьте его в поле "Leave a comment" на GitHub.');
      soundManager.stamp();
    } catch {
      alert('Не удалось скопировать. Выделите текст вручную и нажмите Ctrl+C.');
    }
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
            {!submitted && (
              <>
                <RectButton onClick={handleSubmit} style={{ marginTop: 16, background: 'var(--gold)', color: 'var(--burned)', fontWeight: 'bold' }}>
                  Выложить прогресс на GitHub
                </RectButton>
                <div style={{ fontSize: 10, opacity: 0.5, marginTop: 8, maxWidth: 400, margin: '8px auto 0' }}>
                  Откроется GitHub, а текст рейтинга автоматически скопируется в буфер. Вам останется вставить его и нажать "Submit new issue".
                </div>
              </>
            )}
            
            {submitted && !manualMode && (
              <div style={{ marginTop: 16, padding: 12, background: 'rgba(40, 120, 40, 0.15)', border: '1px solid #2c7a2c', borderRadius: 4, fontSize: 12, textAlign: 'left' }}>
                <b>✅ Текст скопирован в буфер!</b><br/>
                1. Вставьте его в поле "Leave a comment" на GitHub (Ctrl+V).<br/>
                2. Нажмите "Submit new issue".<br/>
                3. Подождите ~минуту и обновите рейтинг.
                <div style={{ marginTop: 8 }}>
                  <RectButton onClick={() => { setSubmitted(false); fetchLeaderboard(); }} style={{ fontSize: 11, padding: '4px 10px' }}>
                    🔄 Обновить рейтинг
                  </RectButton>
                </div>
              </div>
            )}
            
            {manualMode && (
              <div style={{ marginTop: 16, padding: 12, background: 'rgba(180, 150, 40, 0.15)', border: '1px solid var(--gold)', borderRadius: 4, textAlign: 'left' }}>
                <div style={{ fontSize: 12, marginBottom: 8 }}>
                  ⚠️ Автоматическое копирование не сработало. Скопируйте текст вручную:
                </div>
                <textarea
                  readOnly
                  value={manualBody}
                  onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                  style={{ 
                    width: '100%', height: 100, fontSize: 10, fontFamily: 'monospace',
                    background: 'var(--paper)', padding: 8, border: '1px solid var(--paper-edge)',
                    borderRadius: 4, resize: 'vertical'
                  }}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8, justifyContent: 'center' }}>
                  <RectButton onClick={handleCopyManual} style={{ fontSize: 11, padding: '6px 12px' }}>
                    📋 Копировать ещё раз
                  </RectButton>
                  <RectButton onClick={() => window.open(`${REPO_URL}/issues/new?title=${encodeURIComponent(`[SCORE] ${totalScore} - ${player.name}`)}`, '_blank')} style={{ fontSize: 11, padding: '6px 12px' }}>
                    Открыть GitHub
                  </RectButton>
                </div>
              </div>
            )}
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