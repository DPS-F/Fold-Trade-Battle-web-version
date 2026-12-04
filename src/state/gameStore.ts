import { create } from 'zustand';
import { ALL_VISAS } from '../data/visas';
import type { Rarity } from '../data/types';
import { ACHIEVEMENTS, ALL_ACHIEVEMENTS } from '../data/achievements';
import { ALL_QUESTS, type QuestType } from '../data/quests';
import { BATTLE_PASS_REWARDS } from '../data/battlePass';

export interface FleetShip { id: string; templateId: string; maxHp: number; }
export type Screen = 'loading' | 'main-menu' | 'business-prep' | 'business-battle' | 'battle-prep' | 'folding' | 'battle';
export type OverlayId = 'profile' | 'documentation' | 'save-load' | 'feedback' | 'conversion' | 'settings' | 'visas-gallery' | 'rent-select' | 'my-visas' | 'market' | 'production' | 'templates-gallery' | 'folding-overlay' | 'battle-results' | 'business-results' | 'meta-rewards' | 'achievements' | 'level-map' | 'tutorial' | 'ending' | 'battle-pass' | 'rating';

export interface PlayerSettings { musicVolume: number; sfxVolume: number; animations: boolean; uiScale: number; }

export interface PlayerState {
  name: string; gender: 'male' | 'female'; level: number; cyclesDone: number;
  businessWins: number; battleWins: number; 
  currentLevelBusinessWins: number;
  currentLevelBattleWins: number;
  coins: number; diamonds: number; paper: number; paint: number; 
  visasOwned: string[]; visaPieces: Record<string, number>;
  unlockedTemplates: string[]; achievements: string[]; fleet: FleetShip[];
  settings: PlayerSettings; 
  
  lastLoginDate: string; lastWheelSpinDate: string;
  loginStreak: number;
  totalQuestsCompleted: number;
  totalDailyClaims: number;
  shipsFolded: number;
  wheelSpins: number;
  pinballPockets: number;
  
  dailyQuests: string[];
  questProgress: Record<string, number>;
  questsClaimed: string[];
  lastQuestDate: string;

  tutorialCompleted: boolean;
  tutorialStep: number;
  endings: string[]; 
  activeEnding: string | null; 

  bpLevel: number;
  bpClaimedLevels: number[];
  tokenSkin: 'default' | 'silver' | 'gold';
  dataCollectionEnabled: boolean;
}

export interface BusinessWinRewards {
  baseCoins: number;
  basePaper: number;
  bonusCoins: number;
  bonusPaper: number;
  wonVs3: boolean;
  noPenalty: boolean;
  closedVisas: string[];
  playedVisas: string[];
}

export interface GameState {
  screen: Screen; overlayStack: OverlayId[]; player: PlayerState; loaded: boolean;
  setScreen: (s: Screen) => void; openOverlay: (o: OverlayId) => void; closeOverlay: () => void; closeAllOverlays: () => void;
  setPlayerName: (name: string) => void; setPlayerGender: (g: 'male' | 'female') => void;
  addCoins: (n: number) => void; addDiamonds: (n: number) => void; addPaper: (n: number) => void;
  addVisaPiece: (visaId: string, amount: number) => void;
  convertCoinsToDiamonds: () => boolean; convertDiamondsToCoins: () => boolean;
  updateSettings: (s: Partial<PlayerSettings>) => void; markLoaded: () => void;
  registerBusinessWin: (rewards: BusinessWinRewards) => void; 
  registerBattleWin: (isBoss: boolean, flawless: boolean) => void;
  updateFleet: (fleet: FleetShip[]) => void; claimDailyBonus: (coins: number, paper: number) => void;
  spinWheel: (rewardType: string, amount: number) => void; unlockAchievement: (id: string) => void;
  progressQuest: (type: QuestType, amount: number, rarityCondition?: string) => void;
  claimQuestReward: (questId: string) => void;
  finishTutorial: () => void;
  triggerEnding: (endingId: string) => void;
  registerPinballPocket: () => void;
  claimBPReward: (level: number) => void;
  setTutorialStep: (step: number) => void;
  checkRetroactiveAchievements: () => void;
  toggleDataCollection: () => void;
}

const DEFAULT_PLAYER: PlayerState = {
  name: 'Игрок', gender: 'male', level: 1, cyclesDone: 0, businessWins: 0, battleWins: 0,
  currentLevelBusinessWins: 0, currentLevelBattleWins: 0,
  coins: 250, diamonds: 3, paper: 10, paint: 0,
  visasOwned: ['zhiest'], visaPieces: {}, unlockedTemplates: ['scout'],
  achievements: [], fleet: [], settings: { musicVolume: 0.35, sfxVolume: 0.6, animations: true, uiScale: 1 },
  lastLoginDate: '', lastWheelSpinDate: '', loginStreak: 0, totalQuestsCompleted: 0,
  totalDailyClaims: 0, shipsFolded: 0, wheelSpins: 0, pinballPockets: 0,
  dailyQuests: [], questProgress: {}, questsClaimed: [], lastQuestDate: '',
  tutorialCompleted: false, tutorialStep: 0, endings: [], activeEnding: null,
  bpLevel: 0, bpClaimedLevels: [], tokenSkin: 'default',
  dataCollectionEnabled: false,
};

const STORAGE_KEY = 'ftb-save-v1';

function checkLevelUp(p: PlayerState): PlayerState {
  const required = p.level <= 3 ? 1 : p.level <= 6 ? 2 : p.level <= 9 ? 3 : 5;
  
  if (p.currentLevelBusinessWins >= required && p.currentLevelBattleWins >= required && p.level < 12) {
    const newLevel = p.level + 1;
    let newTemplates = [...p.unlockedTemplates];
    if (newLevel >= 4 && !newTemplates.includes('frigate')) newTemplates.push('frigate');
    if (newLevel >= 7 && !newTemplates.includes('battleship')) newTemplates.push('battleship');
    
    return {
      ...p, level: newLevel, currentLevelBusinessWins: 0, currentLevelBattleWins: 0, unlockedTemplates: newTemplates
    };
  }
  return p;
}

function generateDailyQuests(playerVisas: string[]): string[] {
  const ownedRarities = playerVisas.map(id => ALL_VISAS.find(v => v.id === id)?.rarity);
  const validQuests = ALL_QUESTS.filter(q => {
     if (q.type === 'win_with_rarity' && q.rarityCondition) {
         return ownedRarities.includes(q.rarityCondition as any);
     }
     return true;
  });
  const shuffled = [...validQuests].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 5).map(q => q.id);
}

function loadFromStorage(): Partial<PlayerState> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version === 1 && parsed.player) {
      let p = { ...DEFAULT_PLAYER, ...parsed.player };
      
      let updatedTemplates = [...p.unlockedTemplates];
      if (p.level >= 4 && !updatedTemplates.includes('frigate')) updatedTemplates.push('frigate');
      if (p.level >= 7 && !updatedTemplates.includes('battleship')) updatedTemplates.push('battleship');
      p.unlockedTemplates = updatedTemplates;

      if (p.tutorialCompleted && (!p.tutorialStep || p.tutorialStep === 0)) p.tutorialStep = 8;
      if (p.currentLevelBusinessWins === undefined) p.currentLevelBusinessWins = 0;
      if (p.currentLevelBattleWins === undefined) p.currentLevelBattleWins = 0;
      if (p.shipsFolded === undefined) p.shipsFolded = 0;
      if (p.totalDailyClaims === undefined) p.totalDailyClaims = 0;
      if (p.wheelSpins === undefined) p.wheelSpins = 0;

      return p;
    }
  } catch (e) {}
  return null;
}

export function saveToStorage(player: PlayerState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, player })); } catch (e) {}
}

const saved = loadFromStorage();

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'loading', overlayStack: [], player: { ...DEFAULT_PLAYER, ...saved }, loaded: false,

  setScreen: (s) => set({ screen: s, overlayStack: [] }),
  openOverlay: (o) => set((state) => {
    if (state.overlayStack[state.overlayStack.length - 1] === o) return state;
    return { overlayStack: [...state.overlayStack, o] };
  }),
  closeOverlay: () => set((state) => ({ overlayStack: state.overlayStack.slice(0, -1) })),
  closeAllOverlays: () => set({ overlayStack: [] }),

  setPlayerName: (name) => { const player = { ...get().player, name: name.slice(0, 20) }; set({ player }); saveToStorage(player); },
  setPlayerGender: (gender) => { const player = { ...get().player, gender }; set({ player }); saveToStorage(player); },
  
  addCoins: (n) => { 
    const p = get().player;
    const newCoins = Math.max(0, p.coins + n);
    const player = { ...p, coins: newCoins }; 
    set({ player }); saveToStorage(player); 
    
    if (newCoins >= 1000) get().unlockAchievement('rich_man'); 
    if (newCoins >= 2000) get().unlockAchievement('rich_2000');
    if (n > 0) get().progressQuest('earn_coins', n);
  },
  addDiamonds: (n) => { const player = { ...get().player, diamonds: Math.max(0, get().player.diamonds + n) }; set({ player }); saveToStorage(player); },
  addPaper: (n) => { const player = { ...get().player, paper: Math.max(0, get().player.paper + n) }; set({ player }); saveToStorage(player); },
  
  addVisaPiece: (visaId, amount) => {
    const p = get().player;
    const pieces = { ...p.visaPieces };
    pieces[visaId] = (pieces[visaId] || 0) + amount;
    let newVisasOwned = [...p.visasOwned];
    const visa = ALL_VISAS.find(v => v.id === visaId);
    
    if (visa && pieces[visaId] >= visa.piecesRequired && !newVisasOwned.includes(visaId)) {
       newVisasOwned.push(visaId);
       alert(`Вы собрали новую визитку: ${visa.name}!`);
       if (newVisasOwned.length === 10) get().triggerEnding('all_visas');
    }
    const player = { ...p, visaPieces: pieces, visasOwned: newVisasOwned };
    set({ player }); saveToStorage(player);
    
    // Проверка ачивок
    if (newVisasOwned.length >= 3) get().unlockAchievement('collector_1');
    if (newVisasOwned.length >= 5) get().unlockAchievement('collector_2');
    if (newVisasOwned.length >= 8) get().unlockAchievement('collector_3');
    const ownedRarities = newVisasOwned.map(id => ALL_VISAS.find(v => v.id === id)?.rarity);
    if (ownedRarities.includes('rare')) get().unlockAchievement('rare_visa');
    if (ownedRarities.includes('epic')) get().unlockAchievement('epic_visa');
    if (ownedRarities.includes('legendary')) get().unlockAchievement('legendary_visa');
    if (ownedRarities.includes('collection')) get().unlockAchievement('collection_visa');
  },

  convertCoinsToDiamonds: () => {
    const { coins, diamonds } = get().player; if (coins < 300) return false;
    const player = { ...get().player, coins: coins - 300, diamonds: diamonds + 1 };
    set({ player }); saveToStorage(player); return true;
  },
  convertDiamondsToCoins: () => {
    const { coins, diamonds } = get().player; if (diamonds < 1) return false;
    const player = { ...get().player, coins: coins + 150, diamonds: diamonds - 1 };
    set({ player }); saveToStorage(player); return true;
  },
  updateSettings: (s) => { const player = { ...get().player, settings: { ...get().player.settings, ...s } }; set({ player }); saveToStorage(player); },
  
  markLoaded: () => {
    set({ loaded: true });
    get().checkRetroactiveAchievements();
  },

  checkRetroactiveAchievements: () => {
    const p = get().player;
    if (p.visasOwned.length >= 3) get().unlockAchievement('collector_1');
    if (p.visasOwned.length >= 5) get().unlockAchievement('collector_2');
    if (p.visasOwned.length >= 8) get().unlockAchievement('collector_3');
    if (p.visasOwned.length >= 10) get().unlockAchievement('all_visas');
    
    const ownedRarities = p.visasOwned.map(id => ALL_VISAS.find(v => v.id === id)?.rarity);
    if (ownedRarities.includes('rare')) get().unlockAchievement('rare_visa');
    if (ownedRarities.includes('epic')) get().unlockAchievement('epic_visa');
    if (ownedRarities.includes('legendary')) get().unlockAchievement('legendary_visa');
    if (ownedRarities.includes('collection')) get().unlockAchievement('collection_visa');

    if (p.unlockedTemplates.includes('frigate')) get().unlockAchievement('unlock_frigate');
    if (p.unlockedTemplates.includes('battleship')) get().unlockAchievement('unlock_battleship');

    if (p.level >= 5) get().unlockAchievement('level_5');
    if (p.level >= 10) get().unlockAchievement('level_10');
    if (p.level > 3) get().unlockAchievement('boss_3');
    if (p.level > 6) get().unlockAchievement('boss_6');
    if (p.level > 9) get().unlockAchievement('boss_9');
    if (p.level > 12) get().unlockAchievement('boss_12');

    if (p.battleWins >= 10) get().unlockAchievement('battle_10');
    if (p.battleWins >= 25) get().unlockAchievement('battle_25');
    if (p.businessWins >= 10) get().unlockAchievement('business_10');
    if (p.businessWins >= 25) get().unlockAchievement('business_25');
    
    if (p.shipsFolded >= 20) get().unlockAchievement('master_craftsman');
    if (p.wheelSpins >= 10) get().unlockAchievement('wheel_master');
    if (p.totalDailyClaims >= 3) get().unlockAchievement('daily_3');
    if (p.totalDailyClaims >= 7) get().unlockAchievement('daily_7');
    if (p.totalDailyClaims >= 14) get().unlockAchievement('daily_14');
    
    if (p.pinballPockets >= 10) get().unlockAchievement('pinball_10');
    if (p.pinballPockets >= 50) get().unlockAchievement('pinball_50');
    if (p.pinballPockets >= 100) get().unlockAchievement('pinball_100');
    if (p.pinballPockets >= 252) get().unlockAchievement('pinball_252');
  },

  updateFleet: (fleet) => { 
    const oldLen = get().player.fleet.length;
    const grew = fleet.length > oldLen;
    const player = { 
      ...get().player, 
      fleet, 
      shipsFolded: get().player.shipsFolded + (grew ? 1 : 0) 
    }; 
    set({ player }); saveToStorage(player); 
    
    if (grew) {
        get().progressQuest('fold_ships', 1);
        if (player.shipsFolded >= 20) get().unlockAchievement('master_craftsman');
    }
    if (fleet.filter(s => s.templateId === 'battleship').length >= 3) get().unlockAchievement('fleet_3_battleships');
  },

  registerBusinessWin: (rewards) => {
    const { baseCoins, basePaper, bonusCoins, bonusPaper, wonVs3, noPenalty, closedVisas, playedVisas } = rewards;
    
    // Сначала применяем награды (это обновит стейт)
    get().addCoins(baseCoins + bonusCoins);
    get().addPaper(basePaper + bonusPaper);
    
    // Теперь берем свежий стейт и обновляем победы
    const p = get().player;
    const updatedPlayer = {
      ...p,
      businessWins: p.businessWins + 1,
      currentLevelBusinessWins: p.currentLevelBusinessWins + 1
    };
    const finalPlayer = checkLevelUp(updatedPlayer);
    set({ player: finalPlayer }); saveToStorage(finalPlayer);

    // Ачивки
    get().unlockAchievement('first_business_win');
    if (finalPlayer.businessWins >= 10) get().unlockAchievement('business_10');
    if (finalPlayer.businessWins >= 25) get().unlockAchievement('business_25');
    if (wonVs3) get().unlockAchievement('business_vs_3');
    if (noPenalty) get().unlockAchievement('win_no_penalty');
    if (closedVisas.length > 0) get().unlockAchievement('close_visa');
    
    // Комбо
    if (playedVisas.includes('zhiest') && playedVisas.includes('badyaga')) get().unlockAchievement('combo_food_drink');
    if (playedVisas.includes('shesterka') && playedVisas.includes('rtut')) get().unlockAchievement('combo_hardware');
    if (playedVisas.includes('tyaplyap') && playedVisas.includes('zhivchik')) get().unlockAchievement('combo_labor_fish');
    if (playedVisas.includes('oskolok') && playedVisas.includes('time2359')) get().unlockAchievement('combo_time_glass');
    if (playedVisas.includes('smetana') && playedVisas.includes('alebusiness')) get().unlockAchievement('combo_fuel_money');

    // Квесты на редкость
    const ownedRarities = playedVisas.map(id => ALL_VISAS.find(v => v.id === id)?.rarity);
    p.dailyQuests.forEach(qId => {
       const q = ALL_QUESTS.find(x => x.id === qId);
       if (q?.type === 'win_with_rarity' && q.rarityCondition && ownedRarities.includes(q.rarityCondition as any)) {
           get().progressQuest('win_with_rarity', 1, q.rarityCondition);
       }
    });

    get().progressQuest('business_win', 1);

    if (finalPlayer.level === 12 && p.level < 12) get().triggerEnding('level_12');
  },

  registerBattleWin: (isBoss, flawless) => {
    // Шансы зависят от количества собранных визиток
    const collectedCount = get().player.visasOwned.length;
    const roll = Math.random() * 100;
    let rarity: Rarity = 'simple';

    if (collectedCount >= 8) {
        // Буст для последних двух
        if (roll >= 85) rarity = 'collection';
        else if (roll >= 65) rarity = 'legendary';
        else if (roll >= 45) rarity = 'epic';
        else if (roll >= 25) rarity = 'rare';
    } else {
        // Обычные шансы
        if (roll >= 95) rarity = 'collection';
        else if (roll >= 85) rarity = 'legendary';
        else if (roll >= 65) rarity = 'epic';
        else if (roll >= 35) rarity = 'rare';
    }

    if (Math.random() <= 0.75) {
        const p = get().player;
        const visasOfRarity = ALL_VISAS.filter(v => v.rarity === rarity);
        let targetVisa = visasOfRarity.find(v => (p.visaPieces[v.id] || 0) < v.piecesRequired);
        
        if (targetVisa) {
          get().addVisaPiece(targetVisa.id, 1);
        }
    }

    get().addCoins(50);

    // Берем свежий стейт и обновляем победы
    const p = get().player;
    const updatedPlayer = {
      ...p,
      battleWins: p.battleWins + 1,
      currentLevelBattleWins: p.currentLevelBattleWins + 1
    };
    const finalPlayer = checkLevelUp(updatedPlayer);
    set({ player: finalPlayer }); saveToStorage(finalPlayer);

    get().unlockAchievement('first_battle_win');
    if (finalPlayer.battleWins >= 10) get().unlockAchievement('battle_10');
    if (finalPlayer.battleWins >= 25) get().unlockAchievement('battle_25');
    
    if (isBoss) {
      const bossLevel = p.level;
      if (bossLevel === 3) get().unlockAchievement('boss_3');
      if (bossLevel === 6) get().unlockAchievement('boss_6');
      if (bossLevel === 9) get().unlockAchievement('boss_9');
      if (bossLevel === 12) get().unlockAchievement('boss_12');
    }

    get().progressQuest('battle_win', 1);

    if (finalPlayer.level === 12 && p.level < 12) get().triggerEnding('level_12');
  },

  claimDailyBonus: (coins, paper) => {
    const today = new Date().toDateString();
    const p = get().player;
    if (p.lastLoginDate === today) return; // Уже получил сегодня
    
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const newStreak = p.lastLoginDate === yesterday ? p.loginStreak + 1 : 1;
    const newTotalClaims = p.totalDailyClaims + 1;
    
    let newQuests = p.dailyQuests, newQuestProgress = p.questProgress, newQuestsClaimed = p.questsClaimed;
    if (p.lastQuestDate !== today) {
       newQuests = generateDailyQuests(p.visasOwned);
       newQuestProgress = {}; 
       newQuestsClaimed = [];
    }

    get().addCoins(coins);
    get().addPaper(paper);

    // Свежий стейт для безопасного обновления
    const p2 = get().player;
    const player = { 
      ...p2, 
      lastLoginDate: today, loginStreak: newStreak,
      totalDailyClaims: newTotalClaims,
      dailyQuests: newQuests, questProgress: newQuestProgress, questsClaimed: newQuestsClaimed, lastQuestDate: today
    };
    set({ player }); saveToStorage(player);
    
    if (newTotalClaims >= 3) get().unlockAchievement('daily_3');
    if (newTotalClaims >= 7) get().unlockAchievement('daily_7');
    if (newTotalClaims >= 14) get().unlockAchievement('daily_14');
  },

  spinWheel: (rewardType, amount) => {
    const today = new Date().toDateString();
    const p = get().player;
    
    if (p.lastWheelSpinDate !== today) {
        const player = { ...p, lastWheelSpinDate: today };
        set({ player }); saveToStorage(player);
    } else {
        if (p.diamonds < 1) return;
        get().addDiamonds(-1);
    }

    if (rewardType === 'coins') get().addCoins(amount);
    if (rewardType === 'diamonds') get().addDiamonds(amount);
    if (rewardType === 'paper') get().addPaper(amount);
    if (rewardType === 'visaPiece') {
       const pool = ALL_VISAS.filter(v => v.rarity === 'simple' || v.rarity === 'rare');
       const target = pool[Math.floor(Math.random() * pool.length)];
       get().addVisaPiece(target.id, 1);
    }
    
    const p2 = get().player;
    const player = { ...p2, wheelSpins: p2.wheelSpins + 1 };
    set({ player }); saveToStorage(player);
    
    get().progressQuest('spin_wheel', 1);
    if (player.wheelSpins >= 10) get().unlockAchievement('wheel_master');
  },

  unlockAchievement: (id: string) => {
    const p = get().player; if (p.achievements.includes(id)) return;
    const ach = ACHIEVEMENTS[id]; if (!ach) return;
    const newAchievements = [...p.achievements, id];
    
    const player = { ...p, achievements: newAchievements, coins: p.coins + ach.rewardCoins, diamonds: p.diamonds + (ach.rewardDiamonds || 0) };
    set({ player }); saveToStorage(player);
    
    alert(`🏆 Достижение разблокировано: ${ach.title}!\nНаграда: ${ach.rewardCoins} монет.`);
    
    if (newAchievements.length === ALL_ACHIEVEMENTS.length) get().triggerEnding('all_achievements');
  },

  progressQuest: (type, amount, rarityCondition) => {
    const p = get().player;
    if (!p.dailyQuests.length) return;
    let changed = false;
    const newProgress = { ...p.questProgress };
    p.dailyQuests.forEach(qId => {
       const q = ALL_QUESTS.find(x => x.id === qId);
       if (q && q.type === type) {
           if (type === 'win_with_rarity' && q.rarityCondition !== rarityCondition) return;
           newProgress[qId] = (newProgress[qId] || 0) + amount; 
           changed = true; 
       }
    });
    if (changed) { const player = { ...p, questProgress: newProgress }; set({ player }); saveToStorage(player); }
  },

  claimQuestReward: (questId: string) => {
     const p = get().player;
     if (p.questsClaimed.includes(questId)) return;
     const q = ALL_QUESTS.find(x => x.id === questId);
     if (!q) return;
     const prog = p.questProgress[questId] || 0;
     if (prog < q.target) return;

     const newClaimed = [...p.questsClaimed, questId];
     let newBpLevel = p.bpLevel;
     let alertMsg = `Выполнено: ${q.title}. Награда: ${q.rewardCoins} 🪙.`;

     get().addCoins(q.rewardCoins);

     if (newClaimed.length === 5) {
         const pool = ALL_VISAS.filter(v => v.rarity === 'rare' || v.rarity === 'epic');
         const target = pool[Math.floor(Math.random() * pool.length)];
         get().addVisaPiece(target.id, 1);
         
         if (newBpLevel < 14) newBpLevel += 1;
         alertMsg += `\n\n🌟 Все квесты выполнены! Вы получили кусок визитки ${target.name}.`;
         alertMsg += `\n\n⚔️ Баттл-пасс повышен до уровня ${newBpLevel}!`;
     }

     const player = { ...get().player, questsClaimed: newClaimed, bpLevel: newBpLevel, totalQuestsCompleted: p.totalQuestsCompleted + 1 };
     set({ player }); saveToStorage(player);
     alert(alertMsg);
  },

  finishTutorial: () => {
    const player = { ...get().player, tutorialCompleted: true };
    set({ player }); saveToStorage(player);
  },

  setTutorialStep: (step) => {
    const player = { ...get().player, tutorialStep: step };
    set({ player }); saveToStorage(player);
  },

  triggerEnding: (endingId: string) => {
    const p = get().player;
    let newEndings = [...p.endings];
    if (!newEndings.includes(endingId)) newEndings.push(endingId);
    
    if (newEndings.includes('level_12') && newEndings.includes('all_achievements') && newEndings.includes('all_visas')) {
        if (!newEndings.includes('true_ending')) newEndings.push('true_ending');
    }

    const player = { ...p, endings: newEndings, activeEnding: endingId };
    set({ player }); saveToStorage(player);
    get().openOverlay('ending');
  },

  registerPinballPocket: () => {
    const p = get().player;
    const newPockets = p.pinballPockets + 1;
    const player = { ...p, pinballPockets: newPockets };
    set({ player }); saveToStorage(player);

    get().progressQuest('pinball_pocket', 1);

    if (newPockets >= 10) get().unlockAchievement('pinball_10');
    if (newPockets >= 50) get().unlockAchievement('pinball_50');
    if (newPockets >= 100) get().unlockAchievement('pinball_100');
    if (newPockets >= 252) get().unlockAchievement('pinball_252');
  },

  claimBPReward: (level: number) => {
     const p = get().player;
     if (p.bpLevel < level || p.bpClaimedLevels.includes(level)) return;
     
     const reward = BATTLE_PASS_REWARDS.find(r => r.level === level);
     if (!reward) return;
     
     let newSkin = p.tokenSkin;
     
     if (reward.rewardType === 'coins') get().addCoins(reward.amount);
     if (reward.rewardType === 'diamonds') get().addDiamonds(reward.amount);
     if (reward.rewardType === 'paper') get().addPaper(reward.amount);
     if (reward.rewardType === 'visaPiece') {
         const pool = ALL_VISAS.filter(v => v.rarity === 'simple' || v.rarity === 'rare');
         const target = pool[Math.floor(Math.random() * pool.length)];
         get().addVisaPiece(target.id, reward.amount);
     }
     if (reward.rewardType === 'skin_silver') newSkin = 'silver';
     if (reward.rewardType === 'skin_gold') newSkin = 'gold';

     const player = { ...get().player, tokenSkin: newSkin, bpClaimedLevels: [...p.bpClaimedLevels, level] };
     set({ player }); saveToStorage(player);
     alert(`Награда получена: ${reward.label}`);
  },

  toggleDataCollection: () => {
    const player = { ...get().player, dataCollectionEnabled: !get().player.dataCollectionEnabled };
    set({ player }); saveToStorage(player);
  }
}));