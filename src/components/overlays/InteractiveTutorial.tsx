import { useEffect, useState } from 'react';
import { useGameStore } from '../../state/gameStore';
import { soundManager } from '../../audio/soundManager';

const TUTORIAL_STEPS = [
  { target: 'tut-business', text: 'Здесь начинается Бизнес-схватка. Нажмите на левый лист, чтобы зарабатывать монеты!', pos: 'right' },
  { target: 'tut-battle', text: 'А здесь вас ждет Бумажный Бой. Нажмите на правый лист, чтобы сразиться с ботом.', pos: 'left' },
  { target: 'tut-level', text: 'Это ваша Карта Прогресса. Здесь видно, сколько побед нужно до следующего уровня и какие есть концовки.', pos: 'right' },
  { target: 'tut-awards', text: 'Здесь прячутся Ежедневные Награды, Колесо Фортуны и Баттл-Пасс. Не забывайте заходить!', pos: 'top' },
  { target: 'tut-profile', text: 'В профиле можно сменить имя, пол и посмотреть свою статистику.', pos: 'right' },
  { 
    target: 'tut-settings', 
    text: 'В настройках включите галочку «Сбор данных для обучения ИИ»! Сыграйте пару бизнес-схваток, скачайте файл с данными и пришлите нам через «Обратную связь». Чем больше бисзнес-схваток перед скачиванием - тем умнее станут боты в будущем!', 
    pos: 'left' 
  },
];

export function InteractiveTutorial() {
  const step = useGameStore(s => s.player.tutorialStep);
  const overlayStack = useGameStore(s => s.overlayStack);
  const setStep = useGameStore(s => s.setTutorialStep);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const current = TUTORIAL_STEPS[step - 1];
  const isOverlayOpen = overlayStack.length > 0;

  useEffect(() => {
    if (!current || isOverlayOpen) return;
    
    // Небольшая задержка, чтобы DOM обновился после закрытия оверлея
    const timer = setTimeout(() => {
      const el = document.getElementById(current.target);
      if (el) setRect(el.getBoundingClientRect());
    }, 300);

    return () => clearTimeout(timer);
  }, [current, step, isOverlayOpen]);

  // Если туториал не запущен, завершен или открыт какой-то оверлей — ничего не показываем
  if (step === 0 || step > TUTORIAL_STEPS.length || !rect || isOverlayOpen) return null;

  let tooltipTop = rect.top + rect.height / 2;
  let tooltipLeft = rect.left + rect.width + 20;
  let transform = 'translate(0, -50%)';

  if (current.pos === 'left') {
    tooltipLeft = rect.left - 20;
    transform = 'translate(-100%, -50%)';
  } else if (current.pos === 'top') {
    tooltipTop = rect.top - 20;
    tooltipLeft = rect.left + rect.width / 2;
    transform = 'translate(-50%, -100%)';
  }

  const handleNext = () => {
    soundManager.click();
    setStep(step + 1);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, pointerEvents: 'none' }}>
      {/* Затемнение с "дыркой" */}
      <div style={{
        position: 'absolute',
        top: rect.top - 8, left: rect.left - 8,
        width: rect.width + 16, height: rect.height + 16,
        borderRadius: 12, boxShadow: '0 0 0 9999px rgba(0,0,0,0.75)',
        border: '3px solid var(--gold)', pointerEvents: 'none',
        transition: 'all 0.3s ease'
      }} />

      {/* Всплывающая подсказка */}
      <div style={{
        position: 'absolute', top: tooltipTop, left: tooltipLeft, transform,
        background: 'var(--paper)', padding: '16px 20px', borderRadius: 8,
        boxShadow: '0 8px 24px rgba(0,0,0,0.5)', maxWidth: 280,
        border: '2px solid var(--burned)', pointerEvents: 'auto'
      }}>
        <p style={{ margin: 0, fontFamily: 'var(--font-typewriter)', fontSize: 14, lineHeight: 1.5 }}>
          {current.text}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
          <button 
            onClick={() => setStep(TUTORIAL_STEPS.length + 1)}
            style={{ background: 'transparent', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontSize: 12, opacity: 0.6 }}
          >
            Пропустить всё
          </button>
          <button 
            onClick={handleNext}
            style={{ background: 'transparent', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontSize: 12, fontWeight: 'bold', color: 'var(--accent-blue)' }}
          >
            Далее →
          </button>
        </div>
      </div>
    </div>
  );
}