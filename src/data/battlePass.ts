export interface BattlePassReward {
  level: number;
  rewardType: 'coins' | 'diamonds' | 'paper' | 'visaPiece' | 'skin_silver' | 'skin_gold';
  amount: number;
  label: string;
}

export const BATTLE_PASS_REWARDS: BattlePassReward[] = [
  { level: 1, rewardType: 'coins', amount: 150, label: '150 🪙' },
  { level: 2, rewardType: 'paper', amount: 3, label: '3 📄' },
  { level: 3, rewardType: 'coins', amount: 300, label: '300 🪙' },
  { level: 4, rewardType: 'diamonds', amount: 2, label: '2 💎' },
  { level: 5, rewardType: 'coins', amount: 500, label: '500 🪙' },
  { level: 6, rewardType: 'paper', amount: 5, label: '5 📄' },
  { level: 7, rewardType: 'skin_silver', amount: 1, label: 'Серебряная фишка' },
  { level: 8, rewardType: 'diamonds', amount: 3, label: '3 💎' },
  { level: 9, rewardType: 'coins', amount: 800, label: '800 🪙' },
  { level: 10, rewardType: 'diamonds', amount: 4, label: '4 💎' },
  { level: 11, rewardType: 'coins', amount: 1500, label: '1500 🪙' },
  { level: 12, rewardType: 'diamonds', amount: 5, label: '5 💎' },
  { level: 13, rewardType: 'coins', amount: 2000, label: '2000 🪙' },
  { level: 14, rewardType: 'skin_gold', amount: 1, label: 'Золотая фишка + Секретный режим (в будущем)' },
];