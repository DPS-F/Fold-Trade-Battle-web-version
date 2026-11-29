import { Overlay } from '../ui/Overlay';
import { useGameStore } from '../../state/gameStore';
import { soundManager } from '../../audio/soundManager';
import { useEffect, useState } from 'react';
import { RectButton } from '../ui/RectButton';

export function SettingsOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useGameStore(s => s.player.settings);
  const update = useGameStore(s => s.updateSettings);
  const dataCollectionEnabled = useGameStore(s => s.player.dataCollectionEnabled);
  const toggleDataCollection = useGameStore(s => s.toggleDataCollection);

  const [hasLogs, setHasLogs] = useState(false);

  useEffect(() => {
    soundManager.setVolumes(settings.sfxVolume, settings.musicVolume);
    // Проверяем, есть ли сохраненные логи
    const logs = localStorage.getItem('ftb-telemetry');
    if (logs && JSON.parse(logs).length > 0) setHasLogs(true);
    else setHasLogs(false);
  }, [settings.sfxVolume, settings.musicVolume, open]);

  const handleDownloadLogs = () => {
    const raw = localStorage.getItem('ftb-telemetry');
    if (!raw) return alert('Нет сохраненных данных.');
    
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ftb-telemetry-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    soundManager.stamp();
  };

  const handleClearLogs = () => {
    if (confirm('Очистить все сохраненные логи действий?')) {
      localStorage.removeItem('ftb-telemetry');
      setHasLogs(false);
    }
  };

  return (
    <Overlay open={open} title="Настройки" onClose={onClose}>
      <div style={{ display: 'grid', gap: 20 }}>
        <Slider label={`Громкость музыки: ${Math.round(settings.musicVolume * 100)}%`} value={settings.musicVolume} onChange={(v) => update({ musicVolume: v })} />
        <Slider label={`Громкость звуков: ${Math.round(settings.sfxVolume * 100)}%`} value={settings.sfxVolume} onChange={(v) => update({ sfxVolume: v })} />
        <Slider label={`Масштаб интерфейса: ${Math.round(settings.uiScale * 100)}%`} min={0.8} max={1.3} step={0.05} value={settings.uiScale} onChange={(v) => update({ uiScale: v })} />

        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={settings.animations}
            onChange={(e) => update({ animations: e.target.checked })}
          />
          <span style={{ fontFamily: 'var(--font-typewriter)', fontSize: 13 }}>Включить анимации</span>
        </label>

        <div style={{ borderTop: '1px dashed rgba(58,35,24,0.25)', paddingTop: 16, marginTop: 8 }}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={dataCollectionEnabled}
              onChange={toggleDataCollection}
              style={{ marginTop: 3 }}
            />
            <div>
              <span style={{ fontFamily: 'var(--font-typewriter)', fontSize: 13, display: 'block', marginBottom: 4 }}>
                Помочь с обучением ИИ
              </span>
              <span style={{ fontSize: 11, opacity: 0.7, display: 'block', lineHeight: 1.3 }}>
                Отправлять анонимные данные о ваших действиях в бизнес-схватке. Это поможет сделать ботов умнее и интереснее в будущих обновлениях.
              </span>
            </div>
          </label>

          {dataCollectionEnabled && (
            <div style={{ marginTop: 12, background: 'rgba(255,255,255,0.5)', padding: 12, borderRadius: 4, border: '1px solid var(--paper-edge)' }}>
              <div style={{ fontSize: 12, marginBottom: 8 }}>
                Собранных событий: <b>{hasLogs ? 'Есть данные' : 'Пока нет'}</b>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <RectButton onClick={handleDownloadLogs} disabled={!hasLogs} style={{ fontSize: 12, padding: '6px 10px' }}>
                  Скачать JSON
                </RectButton>
                <RectButton onClick={handleClearLogs} disabled={!hasLogs} style={{ fontSize: 12, padding: '6px 10px', background: 'var(--accent-burgundy)', color: 'white' }}>
                  Очистить
                </RectButton>
              </div>
            </div>
          )}
        </div>
      </div>
    </Overlay>
  );
}

function Slider({ label, value, onChange, min = 0, max = 1, step = 0.01 }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ width: '100%', accentColor: 'var(--burned)' }}
      />
    </div>
  );
}