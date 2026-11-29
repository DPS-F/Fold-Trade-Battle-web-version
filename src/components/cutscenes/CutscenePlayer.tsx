import { RectButton } from '../ui/RectButton';
import { LevelsCutscene } from './LevelsCutscene';
import { VisasCutscene } from './VisasCutscene';
import { AchievementsCutscene } from './AchievementsCutscene';
import { TrueEndingCutscene } from './TrueEndingCutscene';

export function CutscenePlayer({ type, onClose }: { type: string; onClose: () => void }) {
  return (
    <div style={{ 
      position: 'fixed', inset: 0, zIndex: 9999, 
      background: '#1a120b', display: 'flex', flexDirection: 'column' 
    }}>
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {type === 'level_12' && <LevelsCutscene />}
        {type === 'all_visas' && <VisasCutscene />}
        {type === 'all_achievements' && <AchievementsCutscene />}
        {type === 'true_ending' && <TrueEndingCutscene />}
      </div>
      
      <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 10 }}>
        <RectButton onClick={onClose} style={{ background: 'var(--paper)' }}>✕ Закрыть</RectButton>
      </div>
    </div>
  );
}