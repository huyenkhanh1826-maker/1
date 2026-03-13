import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { 
  Heart, 
  Lock, 
  X, 
  Shirt, 
  Calendar as CalendarIcon, 
  Sparkles, 
  ChevronRight,
  Trophy,
  MessageCircle,
  Volume2,
  VolumeX,
  RotateCcw,
  Image as ImageIcon,
  Camera
} from 'lucide-react';
import { GameState, DayMessage, WardrobeItem } from './types';
import { MESSAGES, WARDROBE_ITEMS, LOVE_LEVELS } from './constants';

// Fanfare sound URL (Magical Sparkle)
const FANFARE_SOUND = 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3';
// Background music URL (Super Cute & Bubbly)
const BG_MUSIC_URL = 'https://www.chosic.com/wp-content/uploads/2021/04/Kawaii-Kitsune.mp3';
// Message pop sound URL
const MESSAGE_SOUND_URL = 'https://assets.mixkit.co/active_storage/sfx/2354/2354-preview.mp3';

// --- Components ---

const Chibi = ({ outfit, reaction }: { outfit: GameState['currentOutfit'], reaction: string }) => {
  const getOutfitImage = () => {
    // Priority: full > top > hair > accessory
    const itemId = outfit.full || outfit.top || outfit.hair || outfit.accessory;
    const item = WARDROBE_ITEMS.find(i => i.id === itemId);
    return item?.image || '/avatar.jpg';
  };

  return (
    <motion.div 
      className="relative w-48 h-64 mx-auto flex items-center justify-center"
      animate={
        reaction === 'jump' ? { y: [0, -20, 0] } :
        reaction === 'wave' ? { rotate: [0, -5, 5, 0] } :
        reaction === 'blush' ? { scale: [1, 1.05, 1] } :
        {}
      }
      transition={{ duration: 0.5, repeat: reaction !== 'none' ? Infinity : 0 }}
    >
      {/* Shadow */}
      <div className="absolute bottom-4 w-24 h-4 bg-black/10 rounded-full blur-sm" />

      {/* Photo Container */}
      <div className="relative w-40 h-56 bg-white p-2 rounded-3xl shadow-xl border-4 border-pink-200 overflow-hidden rotate-[-2deg]">
        <img 
          src={getOutfitImage()} 
          alt="Bé Quế Anh"
          className="w-full h-full object-cover rounded-2xl"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&h=600';
          }}
          referrerPolicy="no-referrer"
        />
        
        {/* Blush Overlay */}
        {(reaction === 'blush' || reaction === 'heart') && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            className="absolute inset-0 bg-pink-400/30 mix-blend-overlay pointer-events-none"
          />
        )}
      </div>

      {/* Heart Reaction */}
      {reaction === 'heart' && (
        <motion.div 
          className="absolute -top-8 -right-4"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1.5, opacity: 1, y: -20 }}
          transition={{ duration: 0.5 }}
        >
          <Heart className="text-red-500 fill-red-500" size={40} />
        </motion.div>
      )}
    </motion.div>
  );
};

const LoveMeter = ({ points }: { points: number }) => {
  const maxPoints = 3000;
  const percentage = Math.min((points / maxPoints) * 100, 100);
  const currentLevel = LOVE_LEVELS.reduce((prev, curr) => points >= curr.points ? curr : prev, LOVE_LEVELS[0]);

  return (
    <div className="w-full max-w-xs mx-auto bg-white/50 p-4 rounded-3xl shadow-sm border border-pink-100">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-bold text-pink-500 flex items-center gap-1">
          <Heart size={14} className="fill-pink-500" /> Cấp {currentLevel.level}
        </span>
        <span className="text-xs font-medium text-pink-400">{points} / {maxPoints}</span>
      </div>
      <div className="w-full h-3 bg-pink-100 rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-gradient-to-r from-pink-400 to-rose-400"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1 }}
        />
      </div>
      <p className="text-[10px] text-center mt-2 text-pink-600 font-medium italic leading-tight">
        "{currentLevel.description}"
      </p>
    </div>
  );
};

const CalendarGrid = ({ 
  openedDays, 
  onOpenDay,
  startDate,
  isDebug
}: { 
  openedDays: number[], 
  onOpenDay: (day: number) => void,
  startDate: string,
  isDebug: boolean
}) => {
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  
  const getGameDay = () => {
    // Parse YYYY-MM-DD as local date
    const [year, month, day] = startDate.split('-').map(Number);
    const start = new Date(year, month - 1, day);
    start.setHours(0, 0, 0, 0);
    
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    
    const diffTime = now.getTime() - start.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, diffDays);
  };

  const gameDay = getGameDay();

  return (
    <div className="grid grid-cols-5 gap-2 p-4 bg-white/40 rounded-3xl border border-white/60 shadow-inner">
      {days.map(day => {
        const isOpened = openedDays.includes(day);
        const isLocked = !isDebug && day > gameDay && !isOpened;
        
        return (
          <motion.button
            key={day}
            whileHover={!isLocked ? { scale: 1.05 } : {}}
            whileTap={!isLocked ? { scale: 0.95 } : {}}
            onClick={() => !isLocked && onOpenDay(day)}
            className={`
              aspect-square rounded-xl flex flex-col items-center justify-center relative transition-colors
              ${isOpened ? 'bg-pink-400 text-white shadow-md' : 
                isLocked ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 
                'bg-white text-pink-400 border-2 border-pink-100 hover:border-pink-300'}
            `}
          >
            <span className="text-xs font-bold">{day}</span>
            {isOpened ? (
              <Heart size={12} className="fill-white" />
            ) : isLocked ? (
              <Lock size={12} />
            ) : null}
          </motion.button>
        );
      })}
    </div>
  );
};

const Popup = ({ 
  message, 
  onClose 
}: { 
  message: DayMessage, 
  onClose: () => void,
  key?: React.Key
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/20 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border-4 border-pink-100"
      >
        <div className="bg-pink-50 p-4 flex items-center gap-3 border-b border-pink-100">
          <div className="w-10 h-10 bg-pink-200 rounded-full flex items-center justify-center">
            <Heart className="text-pink-500 fill-pink-500" size={20} />
          </div>
          <div>
            <h3 className="font-bold text-pink-600 text-sm">Tin nhắn Ngày {message.day}</h3>
            <p className="text-[10px] text-pink-400">Gửi từ Chibi của bạn</p>
          </div>
          <button onClick={onClose} className="ml-auto p-1 hover:bg-pink-100 rounded-full transition-colors">
            <X size={20} className="text-pink-400" />
          </button>
        </div>
        
        <div className="p-6 text-center">
          <p className="text-gray-700 leading-relaxed font-medium">
            "{message.message}"
          </p>
          
          <div className="mt-6 flex justify-center gap-2">
            {[1, 2, 3].map(i => (
              <motion.div
                key={i}
                animate={{ y: [0, -10, 0], opacity: [0, 1, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }}
              >
                <Heart className="text-red-400 fill-red-400" size={16} />
              </motion.div>
            ))}
          </div>
        </div>
        
        <button 
          onClick={onClose}
          className="w-full py-4 bg-pink-500 text-white font-bold hover:bg-pink-600 transition-colors"
        >
          Đóng
        </button>
      </motion.div>
    </motion.div>
  );
};

const Album = ({ 
  unlockedItems, 
  currentOutfit, 
  onSelect 
}: { 
  unlockedItems: string[], 
  currentOutfit: GameState['currentOutfit'], 
  onSelect: (item: WardrobeItem) => void 
}) => {
  const categories = ['lv5', 'lv10', 'lv15', 'lv20', 'lv25', 'lv30'] as const;
  const [activeTab, setActiveTab] = useState<typeof categories[number]>('lv5');

  const filteredItems = WARDROBE_ITEMS.filter(item => item.type === activeTab);

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-t-3xl p-6 shadow-2xl border-t border-pink-100 h-[60vh] overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-pink-600 flex items-center gap-2">
          <Camera size={24} /> Album Ảnh Bé
        </h2>
      </div>
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex flex-wrap gap-1 bg-pink-50 p-1 rounded-xl">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`flex-1 min-w-[60px] px-2 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-colors ${activeTab === cat ? 'bg-pink-500 text-white' : 'text-pink-400 hover:bg-pink-100'}`}
            >
              {cat.replace('lv', 'Level ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {filteredItems.map(item => {
          const isUnlocked = unlockedItems.includes(item.id);
          const isSelected = Object.values(currentOutfit).includes(item.id);

          return (
            <button
              key={item.id}
              disabled={!isUnlocked}
              onClick={() => onSelect(item)}
              className={`
                relative aspect-[3/4] rounded-2xl flex flex-col items-center justify-center border-2 transition-all overflow-hidden
                ${isSelected ? 'border-pink-500 bg-pink-50' : 'border-transparent bg-white shadow-sm'}
                ${!isUnlocked ? 'opacity-50 grayscale cursor-not-allowed' : 'hover:border-pink-200'}
              `}
            >
              {item.image ? (
                <img src={item.image} alt={item.name} className="absolute inset-0 w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <span className="text-3xl mb-1">{item.icon}</span>
              )}
              
              <div className="absolute inset-x-0 bottom-0 bg-white/80 backdrop-blur-sm p-1">
                <span className="text-[8px] font-bold text-gray-700 text-center block truncate">{item.name}</span>
              </div>
              
              {!isUnlocked && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 backdrop-blur-sm rounded-2xl">
                  <Lock size={16} className="text-white" />
                  <span className="text-[8px] font-bold text-white mt-1">Ngày {item.unlockDay}</span>
                </div>
              )}
              
              {isSelected && (
                <div className="absolute top-2 right-2 w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center shadow-md z-10">
                  <Sparkles size={12} className="text-white" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Notification = ({ message, onClose }: { message: string, onClose: () => void, key?: React.Key }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 20 }}
      exit={{ opacity: 0, y: -50 }}
      className="fixed top-0 left-1/2 -translate-x-1/2 z-[100] bg-white px-6 py-3 rounded-full shadow-xl border-2 border-pink-200 flex items-center gap-3"
    >
      <Trophy className="text-yellow-500" size={20} />
      <span className="text-sm font-bold text-pink-600">{message}</span>
    </motion.div>
  );
};

// --- Main App ---

export default function App() {
  const [state, setState] = useState<GameState | null>(null);
  const [activePopup, setActivePopup] = useState<DayMessage | null>(null);
  const [showWardrobe, setShowWardrobe] = useState(false);
  const [chibiReaction, setChibiReaction] = useState<'none' | 'wave' | 'blush' | 'jump' | 'heart'>('none');
  const [notification, setNotification] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isDebug, setIsDebug] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'chibi', text: string}[]>([]);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showChat && chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, showChat]);

  const playMessageSound = () => {
    if (!isMuted) {
      const audio = new Audio(MESSAGE_SOUND_URL);
      audio.volume = 0.4;
      audio.play().catch(() => {});
    }
  };

  const sendHeart = () => {
    setChibiReaction('heart');
    playMessageSound();
    
    const responses = [
      "Bé iu anh bé iu anh, anh iu nhớ bé ùi hả, bé sắp về òi anh iu chờ bé thêm mín nữa nhá",
      "Uiii lại nhớ bé á, bé ở đây mò, lẹ lắm bé kia hong rep anh được thì bé rep anh nhá",
      "Bé cũng nhớ anh lắm đóoo, Danh Thành Đô của béee ngoan nhá",
      "Anh nhấn hoài cũng hong sao mò, trữ suộc cho anh hơi bị nhiều đóooo",
      "Anh oiiii, nhớ anh nhớ anh lắm lắm lắm luôn rồiiiii",
      "Danh Thành Đô ơi em thèm trà sữa kem trứngggggggggg",
      "Nhớ anhhhh vãi oooooooo, trong đây cũng hong có bé vịt để ôm cơ",
      "Bé iu anhhhhhhhhhhhhhhhhhhhhh",
      "Danh Thành Đô là con bòoooooooooooooooo",
      "Danh Thành Đô ơi, nếu bạn gái anh cùng tông màu da với anh anh vẫn iu nhỷ?!!!!!",
      "Danh Thành Đô ơiiiii, nhớ hơi bé honggggg??????????",
      "Danh Thành Đô ơiiiii, em muốn chơi liên quân quó hò",
      "Bé iu anh lắm đó, nhớ em lắm rồi hảaaaaaaaaaaa",
      "Em mới tiêm môi hồi ngày 5/3 em nghĩ em cần tiêm thêm một mũi nữa!!!!!!",
      "Chếc ùiii, cái suộc này hết nó sẽ quay lại từ đầu đó, em sẽ ráng viết nhiều chút",
      "Danh Thành Đô ơi, nhớ anh chếc mấc nhưng mà anh nói phải sống!? Nên nhớ anh vừa vừa hoiiii",
      "Cơm canh cá mặn thiếu mỹ nhân rồi, liu liuuuuu, mỹ nhân đi ra trận rồi đó có biết hong?",
      "Nhưng mà bé nói thiệc nhá, mấy ngày bé sắp đi quân sự, anh hong có dành nhiều thời gian cho bé đâuu, chẳng tâm sự chẳng nói với bé gì nhiều hết chơn, bé hơi buồn một xíu đó mà bé vô đây òi hihi, cái thành ra hỏng nào nói nhiều luôn",
      "Nãy bé nói thế thui, chứ bé thích anh lắm đóooooo, anh iu đợi bé về nhá",
      "Bé iu anhhhhhhhhhhhhhhhhhhh quá i, tháng 7 mình gặp nhau nhé",
      "Nhớ em thì anh mở voice em lên nghe nháaaaaaaaa, đồ nghề bé để lại đầy đủ lắm đó",
      "Hai con bò liệu có mukbang nhau không nhỉ"
    ];

    setChatHistory(prev => [...prev, {role: 'user', text: '❤️'}]);

    setTimeout(() => {
      playMessageSound();
      setChatHistory(current => {
        const chibiMessagesCount = current.filter(msg => msg.role === 'chibi').length;
        const index = chibiMessagesCount % responses.length;
        return [...current, {role: 'chibi', text: responses[index]}];
      });
    }, 600);

    setTimeout(() => setChibiReaction('none'), 2000);
  };
  const [bgMusic] = useState(() => {
    const audio = new Audio(BG_MUSIC_URL);
    audio.loop = true;
    audio.volume = 0.5;
    audio.addEventListener('canplaythrough', () => console.log('Audio loaded successfully'), { once: true });
    audio.addEventListener('error', (e) => console.error('Audio load error:', e));
    return audio;
  });

  // Handle background music
  useEffect(() => {
    if (hasStarted && !isMuted) {
      bgMusic.play().catch(() => {
        // Autoplay blocked
      });
    } else {
      bgMusic.pause();
    }
  }, [isMuted, bgMusic, hasStarted]);

  // Load state
  useEffect(() => {
    fetch('/api/state')
      .then(res => res.json())
      .then(data => setState(data));
  }, []);

  // Save state helper
  const saveState = async (newState: GameState) => {
    setState(newState);
    await fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newState)
    });
  };

  const handleOpenDay = (day: number) => {
    if (!state) return;

    // Explicitly check if day is locked based on startDate
    const [year, month, d] = state.startDate.split('-').map(Number);
    const start = new Date(year, month - 1, d);
    start.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diffTime = now.getTime() - start.getTime();
    const gameDay = Math.max(1, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);

    if (!isDebug && day > gameDay && !state.openedDays.includes(day)) {
      setNotification("Ngày này chưa đến đâu anh iu ơi, từ từ nha ❤️");
      return;
    }

    if (state.openedDays.includes(day)) {
      setActivePopup(MESSAGES.find(m => m.day === day) || null);
      return;
    }

    const message = MESSAGES.find(m => m.day === day);
    if (!message) return;

    const todayStr = new Date().toISOString().split('T')[0];
    let newStreak = state.currentStreak;
    
    if (state.lastOpenedDate) {
      const lastDate = new Date(state.lastOpenedDate);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      if (state.lastOpenedDate === yesterdayStr) {
        newStreak += 1;
      } else if (state.lastOpenedDate !== todayStr) {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    const newOpenedDays = [...state.openedDays, day];
    
    // Streak bonus: Double points every 7 days
    let pointsToAdd = 100;
    let streakBonusMsg = "";
    if (newStreak > 0 && newStreak % 7 === 0) {
      pointsToAdd = 200;
      streakBonusMsg = `Chuỗi ${newStreak} ngày! Bạn nhận được x2 điểm tim (+200) ❤️✨`;
    }
    
    const newLovePoints = state.lovePoints + pointsToAdd;
    
    // Check for unlocks
    const newlyUnlocked = WARDROBE_ITEMS.filter(item => 
      item.unlockDay === day && !state.wardrobe.includes(item.id)
    );

    if (newlyUnlocked.length > 0) {
      setNotification(`Bạn đã mở khóa ${newlyUnlocked.length} ảnh mới! ✨`);
      
      // Play fanfare sound
      const audio = new Audio(FANFARE_SOUND);
      audio.volume = 0.5;
      audio.play().catch(e => console.log('Audio play failed:', e));

      // Trigger confetti
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF69B4', '#FFB6C1', '#FFC0CB', '#FF1493']
      });
    } else if (streakBonusMsg) {
      setNotification(streakBonusMsg);
      
      // Also trigger a small confetti for streak bonus
      confetti({
        particleCount: 80,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#FFD700', '#FF69B4']
      });
    }

    // Streak notifications
    if (newStreak === 3 && !streakBonusMsg) setNotification("Chuỗi 3 ngày! Chibi có lời nhắn đặc biệt cho bạn đó ❤️");

    const newState: GameState = {
      ...state,
      openedDays: newOpenedDays,
      lovePoints: newLovePoints,
      currentStreak: newStreak,
      lastOpenedDate: todayStr,
      wardrobe: [...state.wardrobe, ...newlyUnlocked.map(i => i.id)]
    };

    saveState(newState);
    setActivePopup(message);
    setChibiReaction(message.chibiReaction);
    
    // Reset reaction after a while
    setTimeout(() => setChibiReaction('none'), 3000);
  };

  const handleSelectOutfit = (item: WardrobeItem) => {
    if (!state) return;
    
    const newOutfit = { ...state.currentOutfit };
    
    if (item.type.startsWith('lv') || item.type === 'full') {
      newOutfit.full = item.id;
      delete newOutfit.top;
      delete newOutfit.bottom;
      delete newOutfit.hair;
      delete newOutfit.accessory;
    } else {
      delete newOutfit.full;
      (newOutfit as any)[item.type] = item.id;
    }

    saveState({ ...state, currentOutfit: newOutfit });
    setChibiReaction('jump');
    
    // Small confetti for outfit change
    confetti({
      particleCount: 30,
      spread: 40,
      origin: { y: 0.8 },
      colors: ['#FFB6C1', '#D8BFD8']
    });

    setTimeout(() => setChibiReaction('none'), 1000);
  };

  const handleReset = async () => {
    try {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const localToday = `${year}-${month}-${day}`;

      const response = await fetch('/api/reset', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startDate: localToday })
      });
      
      if (response.ok) {
        const res = await fetch('/api/state');
        const data = await res.json();
        setState(data);
        setChatHistory([]);
        setNotification('Đã reset thành công! Bé sẽ bắt đầu lại từ đầu nha ❤️');
        setShowResetConfirm(false);
        setHasStarted(false); // Go back to welcome screen
      } else {
        throw new Error('Reset failed');
      }
    } catch (error) {
      console.error('Reset error:', error);
      setNotification('Có lỗi xảy ra khi reset. Anh thử lại nhé!');
    }
  };

  const DebugControls = () => (
    <div className="fixed top-4 left-4 flex flex-col gap-2 z-[100]">
      <button 
        onClick={() => setIsDebug(!isDebug)}
        className={`text-[10px] font-bold px-3 py-1.5 rounded-full border shadow-sm transition-colors ${isDebug ? 'bg-red-500 text-white border-red-600' : 'bg-white text-gray-400 border-gray-200'}`}
      >
        DEBUG: {isDebug ? 'ON' : 'OFF'}
      </button>
      {isDebug && (
        <button 
          onClick={() => setShowResetConfirm(true)}
          className="text-[10px] font-bold px-3 py-1.5 rounded-full border bg-black text-white border-black shadow-lg active:scale-95 transition-transform"
        >
          RESET GAME
        </button>
      )}
    </div>
  );

  if (!state) return (
    <div className="min-h-screen bg-[#FFF5F7] flex items-center justify-center">
      <motion.div 
        animate={{ scale: [1, 1.1, 1] }} 
        transition={{ repeat: Infinity, duration: 1 }}
      >
        <Heart className="text-pink-400 fill-pink-400" size={48} />
      </motion.div>
    </div>
  );

  if (!hasStarted) return (
    <div className="min-h-screen bg-[#FFF5F7] flex flex-col items-center justify-center p-6 text-center">
      <DebugControls />
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white p-8 rounded-[40px] shadow-2xl border-4 border-pink-200 max-w-sm w-full"
      >
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <motion.div 
              animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Heart className="text-pink-500 fill-pink-500" size={80} />
            </motion.div>
            <Sparkles className="absolute -top-2 -right-2 text-yellow-400" size={32} />
          </div>
        </div>
        
        <h1 className="text-2xl font-black text-pink-600 mb-2">Hello anh iu của bé</h1>
        <p className="text-gray-600 mb-8 text-sm leading-relaxed">
          Món quà nho nhỏ bé iu dành cho anh đó
        </p>
        
        <button 
          onClick={() => setHasStarted(true)}
          className="w-full py-4 bg-gradient-to-r from-pink-500 to-rose-400 text-white font-black rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3"
        >
          đi thuiiii <ChevronRight size={24} />
        </button>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFF5F7] font-sans text-gray-800 overflow-x-hidden pb-24">
      <AnimatePresence mode="wait">
        {showResetConfirm && (
          <div key="reset-confirm" className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white p-8 rounded-[32px] shadow-2xl max-w-sm w-full text-center border-4 border-pink-100"
            >
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="text-pink-500" size={32} />
              </div>
              <h3 className="text-xl font-black text-gray-800 mb-2">Reset lại từ đầu?</h3>
              <p className="text-gray-500 text-sm mb-8 leading-relaxed">
                Anh có chắc muốn reset không? Tất cả ảnh và ngày đã mở sẽ bị khóa lại đó ❤️
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={handleReset}
                  className="w-full py-4 bg-pink-500 text-white font-bold rounded-2xl shadow-lg hover:bg-pink-600 transition-colors"
                >
                  Chắc chắn luôn ❤️
                </button>
                <button 
                  onClick={() => setShowResetConfirm(false)}
                  className="w-full py-4 bg-gray-100 text-gray-500 font-bold rounded-2xl hover:bg-gray-200 transition-colors"
                >
                  Bé đùa thui, hông reset đâu
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {notification && (
          <Notification key="notification" message={notification} onClose={() => setNotification(null)} />
        )}
      </AnimatePresence>

      {/* Header / Chibi Area */}
      <div className="relative pt-10 pb-6 px-6 bg-gradient-to-b from-pink-100/50 to-transparent">
        <DebugControls />
        <div className="absolute top-4 right-4 flex gap-2 z-50">
          <button 
            onClick={() => setShowResetConfirm(true)}
            className="p-2 bg-white rounded-xl shadow-sm text-gray-400 hover:bg-gray-50 transition-colors border border-gray-100 active:scale-90"
            title="Reset Game"
          >
            <RotateCcw size={20} />
          </button>
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 bg-white rounded-xl shadow-sm text-pink-500 hover:bg-pink-50 transition-colors border border-pink-50"
            title={isMuted ? "Bật nhạc" : "Tắt nhạc"}
          >
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          <button 
            onClick={() => setShowWardrobe(true)}
            className="p-2 bg-white rounded-xl shadow-sm text-pink-500 hover:bg-pink-50 transition-colors border border-pink-50"
            title="Xem Album Ảnh"
          >
            <ImageIcon size={20} />
          </button>
        </div>

        <div className="text-center mb-4 mt-12">
          <h1 className="text-2xl font-black text-pink-600 tracking-tight">Đếm ngược 30 ngày bé Quế Anh đi quân sự về</h1>
          <p className="text-xs text-pink-400 font-medium">[ Anh iu của bé nhớ vào hằng ngày đó❤️✨]</p>
        </div>

        <Chibi outfit={state.currentOutfit} reaction={chibiReaction} />
        
        <div className="mt-4">
          <LoveMeter points={state.lovePoints} />
        </div>
      </div>

      {/* Calendar Area */}
      <div className="px-6 mt-4">
        <div className="flex items-center gap-2 mb-4">
          <CalendarIcon className="text-pink-500" size={20} />
          <h2 className="font-bold text-gray-700">Lịch đếm ngược</h2>
          <div className="ml-auto bg-pink-100 px-3 py-1 rounded-full text-[10px] font-bold text-pink-600">
            {state.openedDays.length} / 30 Ngày
          </div>
        </div>
        
        <CalendarGrid 
          openedDays={state.openedDays} 
          onOpenDay={handleOpenDay} 
          startDate={state.startDate}
          isDebug={isDebug}
        />
      </div>

      {/* Floating Hearts Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-pink-200/40"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: window.innerHeight + 100,
              scale: Math.random() * 0.5 + 0.5
            }}
            animate={{ 
              y: -100,
              x: `calc(${Math.random() * 100}vw + ${Math.sin(i) * 50}px)`
            }}
            transition={{ 
              duration: Math.random() * 10 + 10, 
              repeat: Infinity,
              ease: "linear"
            }}
          >
            <Heart fill="currentColor" size={Math.random() * 20 + 10} />
          </motion.div>
        ))}
      </div>

      {/* Popups, Wardrobe & Chat */}
      <AnimatePresence mode="wait">
        {showChat && (
          <div key="chat" className="fixed inset-0 z-[70] flex flex-col justify-end bg-black/40 backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setShowChat(false)} />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="bg-white rounded-t-[40px] p-6 shadow-2xl h-[70vh] flex flex-col relative z-10"
            >
              <div className="flex justify-between items-center mb-4 border-b border-pink-50 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center">
                    <Heart className="text-pink-500 fill-pink-500" size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-pink-600">Trò chuyện với Bé</h3>
                    <p className="text-[10px] text-green-500 font-bold">Đang nhớ anh... ❤️</p>
                  </div>
                </div>
                <button onClick={() => setShowChat(false)} className="p-2 bg-gray-50 rounded-full">
                  <X size={20} className="text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 p-2" ref={chatContainerRef}>
                {chatHistory.length === 0 && (
                  <div className="text-center py-10">
                    <p className="text-gray-400 text-sm">Gửi tim cho bé để bắt đầu trò chuyện nha!</p>
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm font-medium ${
                      msg.role === 'user' ? 'bg-pink-500 text-white rounded-tr-none' : 'bg-pink-50 text-pink-700 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="pt-4 flex gap-2">
                <button 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    sendHeart();
                  }}
                  className="flex-1 py-4 bg-pink-500 text-white font-black rounded-2xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                  Gửi Tim Cho Bé <Heart size={20} className="fill-white" />
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {activePopup && (
          <Popup 
            key="popup"
            message={activePopup} 
            onClose={() => setActivePopup(null)} 
          />
        )}
        
        {showWardrobe && (
          <div key="wardrobe" className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/40 backdrop-blur-sm">
            <div className="absolute inset-0" onClick={() => setShowWardrobe(false)} />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <Album 
                unlockedItems={state.wardrobe} 
                currentOutfit={state.currentOutfit} 
                onSelect={handleSelectOutfit} 
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Nav (Mobile Style) */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-2 flex justify-around items-center z-40">
        <button 
          onClick={() => { setShowWardrobe(false); setShowChat(false); }}
          className={`flex flex-col items-center gap-1 p-3 transition-colors ${(!showWardrobe && !showChat) ? 'text-pink-500' : 'text-gray-400 hover:text-pink-400'}`}
        >
          <CalendarIcon size={20} />
          <span className="text-[10px] font-bold">Lịch</span>
        </button>
        <button 
          onClick={() => { setShowWardrobe(true); setShowChat(false); }}
          className={`flex flex-col items-center gap-1 p-3 transition-colors ${showWardrobe ? 'text-pink-500' : 'text-gray-400 hover:text-pink-400'}`}
        >
          <ImageIcon size={20} />
          <span className="text-[10px] font-bold">Album</span>
        </button>
        <button 
          onClick={() => { setShowChat(true); setShowWardrobe(false); }}
          className={`flex flex-col items-center gap-1 p-3 transition-colors ${showChat ? 'text-pink-500' : 'text-gray-400 hover:text-pink-400'}`}
        >
          <MessageCircle size={20} />
          <span className="text-[10px] font-bold">Chat</span>
        </button>
      </div>
    </div>
  );
}
