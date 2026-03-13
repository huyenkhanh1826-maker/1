
export interface WardrobeItem {
  id: string;
  name: string;
  type: 'top' | 'bottom' | 'hair' | 'accessory' | 'full' | 'lv5' | 'lv10' | 'lv15' | 'lv20' | 'lv25' | 'lv30';
  unlockDay: number;
  color?: string;
  icon: string;
  image?: string;
}

export interface GameState {
  openedDays: number[];
  lovePoints: number;
  currentStreak: number;
  lastOpenedDate: string | null;
  startDate: string; // The date the user started the game
  wardrobe: string[];
  currentOutfit: {
    top?: string;
    bottom?: string;
    hair?: string;
    accessory?: string;
    full?: string;
  };
}

export interface DayMessage {
  day: number;
  message: string;
  chibiReaction: 'wave' | 'blush' | 'jump' | 'heart';
}
