import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { useGameState } from './hooks/useGameState';
import { HeroStats } from './components/HeroStats';
import { QuestBoard } from './components/QuestBoard';
import { Auth } from './components/Auth';
import { Dashboard } from './components/Dashboard';
import { Profile } from './components/Profile';
import { Onboarding } from './components/Onboarding';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from './lib/supabase';
import type { Session, AuthChangeEvent } from '@supabase/supabase-js';
import { Shop } from './components/Shop';
import { LogOut, Map, User, Sword, Clock, ShoppingBag } from 'lucide-react';
import { Rituals } from './components/Rituals';
import clsx from 'clsx';
import confetti from 'canvas-confetti';
import { usePrevious } from './hooks/usePrevious';

function AppContent() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const [isShaking, setIsShaking] = useState(false);
  const [showShop, setShowShop] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const { gameState, addTask, completeTask, deleteTask, revivePlayer, refreshGameState, addRoutine, updateRoutine, overrideRoutine, deleteRoutine, hideRoutineForDate, unhideRoutineForDate, addOneOffRoutine, completeRoutine, buyItem, equipItem } = useGameState(session?.user.id);
  const { userStats, tasks, routines, routineTemplates } = gameState;
  const prevUserStats = usePrevious(userStats);

  // Juice: Level Up Confetti
  useEffect(() => {
    if (prevUserStats && userStats.level > prevUserStats.level) {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#A855F7', '#22C55E', '#FFD700']
      });
    }
  }, [userStats.level, prevUserStats]);

  // Juice: Damage Shake
  useEffect(() => {
    if (prevUserStats && userStats.hp < prevUserStats.hp) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  }, [userStats.hp, prevUserStats]);


  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-primary font-pixel animate-pulse">Loading Realm...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  // Onboarding Check
  if (!userStats.onboardingComplete) {
    return (
      <Onboarding
        userId={session.user.id}
        onComplete={() => {
          refreshGameState();
        }}
      />
    );
  }

  return (
    <div className={clsx(
      "min-h-screen bg-background bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-background to-background text-white font-sans selection:bg-primary/30 pb-20 md:pb-0 transition-transform",
      isShaking && "animate-shake"
    )}>

      {/* Shop Modal */}
      <AnimatePresence>
        {showShop && (
          <Shop userStats={userStats} buyItem={buyItem} onClose={() => setShowShop(false)} />
        )}
      </AnimatePresence>

      {/* Game Over Overlay */}
      <AnimatePresence>
        {userStats.hp <= 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          >
            <div className="text-center space-y-6 max-w-sm w-full">
              <h1 className="text-5xl font-pixel text-danger drop-shadow-[0_0_15px_rgba(220,38,38,0.8)] tracking-widest uppercase animate-pulse">
                Game Over
              </h1>
              <p className="text-gray-400 font-mono">You have been slain by the forces of procrastination.</p>

              <div className="glass-panel p-6 rounded-xl">
                <p className="mb-4 text-sm text-gray-300 font-pixel">Resurrection Cost: <span className="text-game-gold font-bold">50 GP</span></p>
                <button
                  onClick={revivePlayer}
                  disabled={userStats.gold < 50}
                  className="w-full py-3 bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 disabled:from-gray-700 disabled:to-gray-800 disabled:text-gray-500 text-black font-pixel text-xs uppercase tracking-wide rounded-lg shadow-lg hover:shadow-yellow-500/20 transition-all disabled:cursor-not-allowed"
                >
                  {userStats.gold < 50 ? "Not Enough Gold" : "Revive Hero"}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto p-4 md:p-8 h-screen flex flex-col md:flex-row gap-6">

        {/* Left Column (Desktop) / Header (Mobile) */}
        <div className="md:w-1/3 flex flex-col gap-6 z-10 sticky top-0 md:static">
          <header className="hidden md:flex justify-between items-center mb-2">
            <h1 className="text-3xl font-pixel italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-primary to-pink-400 drop-shadow-sm">
              QUESTLOG <span className="text-[10px] font-sans font-normal text-gray-500 ml-2 not-italic tracking-normal">PRO</span>
            </h1>
            <button
              onClick={() => supabase.auth.signOut()}
              className="text-xs text-danger hover:text-red-300 flex items-center gap-1 transition-colors"
              title="Log Out"
            >
              <LogOut size={14} />
            </button>
          </header>

          <HeroStats stats={userStats} />

          {/* Desktop Nav */}
          <div className="hidden md:block flex-1 glass-panel rounded-xl p-4 text-xs text-gray-500 overflow-y-auto">
            <h3 className="font-pixel text-[10px] text-gray-600 mb-4 uppercase tracking-widest">Navigation</h3>
            <nav className="space-y-2">
              <Link to="/" className={clsx("block p-3 rounded-lg transition-colors flex items-center gap-3", location.pathname === '/' ? "bg-primary/20 text-white border border-primary/30 shadow-[0_0_10px_rgba(168,85,247,0.3)]" : "hover:bg-white/5 hover:text-gray-300")}>
                <Map size={16} /> Dashboard
              </Link>
              <Link to="/quests" className={clsx("block p-3 rounded-lg transition-colors flex items-center gap-3", location.pathname === '/quests' ? "bg-primary/20 text-white border border-primary/30 shadow-[0_0_10px_rgba(168,85,247,0.3)]" : "hover:bg-white/5 hover:text-gray-300")}>
                <Sword size={16} /> Quest Board
              </Link>
              <Link to="/rituals" className={clsx("block p-3 rounded-lg transition-colors flex items-center gap-3", location.pathname === '/rituals' ? "bg-primary/20 text-white border border-primary/30 shadow-[0_0_10px_rgba(168,85,247,0.3)]" : "hover:bg-white/5 hover:text-gray-300")}>
                <Clock size={16} /> Rituals
              </Link>
              <Link to="/profile" className={clsx("block p-3 rounded-lg transition-colors flex items-center gap-3", location.pathname === '/profile' ? "bg-primary/20 text-white border border-primary/30 shadow-[0_0_10px_rgba(168,85,247,0.3)]" : "hover:bg-white/5 hover:text-gray-300")}>
                <User size={16} /> Profile
              </Link>
            </nav>
          </div>
        </div>

        {/* Right Column (Content Area) */}
        <div className="flex-1 md:h-full overflow-hidden relative">
          <Routes>
            <Route path="/" element={
              <Dashboard
                userStats={userStats}
                tasks={tasks}
                routines={routines}
                onOpenShop={() => setShowShop(true)}
              />
            } />
            <Route path="/quests" element={
              <QuestBoard
                tasks={tasks}
                addTask={addTask}
                completeTask={completeTask}
                deleteTask={deleteTask}
              />
            } />
            <Route path="/rituals" element={
              <div className="h-full p-4">
                <Rituals
                  routines={routines}
                  routineTemplates={routineTemplates}
                  addRoutine={addRoutine}
                  updateRoutine={updateRoutine}
                  overrideRoutine={overrideRoutine}
                  deleteRoutine={deleteRoutine}
                  hideRoutineForDate={hideRoutineForDate}
                  unhideRoutineForDate={unhideRoutineForDate}
                  addOneOffRoutine={addOneOffRoutine}
                  completeRoutine={completeRoutine}
                />
              </div>
            } />
            <Route path="/profile" element={<Profile userStats={userStats} tasks={tasks} equipItem={equipItem} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background/90 backdrop-blur-lg border-t border-white/10 p-4 flex justify-around items-center z-40">
        <Link to="/" className={clsx("flex flex-col items-center gap-1 transition-colors", location.pathname === '/' ? "text-primary" : "text-gray-500")}>
          <Map size={20} />
          <span className="text-[10px] font-pixel capitalize">Home</span>
        </Link>
        <Link to="/quests" className={clsx("flex flex-col items-center gap-1 transition-colors", location.pathname === '/quests' ? "text-primary" : "text-gray-500")}>
          <Sword size={20} />
          <span className="text-[10px] font-pixel capitalize">Quests</span>
        </Link>
        {/* Mobile Shop Button */}
        <button onClick={() => setShowShop(true)} className={clsx("flex flex-col items-center gap-1 transition-colors text-purple-400")}>
          <ShoppingBag size={20} />
          <span className="text-[10px] font-pixel capitalize">Shop</span>
        </button>
        <Link to="/rituals" className={clsx("flex flex-col items-center gap-1 transition-colors", location.pathname === '/rituals' ? "text-primary" : "text-gray-500")}>
          <Clock size={20} />
          <span className="text-[10px] font-pixel capitalize">Rituals</span>
        </Link>
        <Link to="/profile" className={clsx("flex flex-col items-center gap-1 transition-colors", location.pathname === '/profile' ? "text-primary" : "text-gray-500")}>
          <User size={20} />
          <span className="text-[10px] font-pixel capitalize">Hero</span>
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
