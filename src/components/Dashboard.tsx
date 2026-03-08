import React, { useEffect, useState } from 'react';
import type { UserStats, Task, Routine } from '../types';
import { Link } from 'react-router-dom';
import { Sword, Scroll, User, Trophy, Sparkles, Clock, CheckCircle2, Circle, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';
import { getRandomMotivationalQuote } from '../utils/sassyAI';
import clsx from 'clsx';

interface DashboardProps {
    userStats: UserStats;
    tasks: Task[];
    routines: Routine[];
    onOpenShop: () => void;
}

// ── Compact daily-path widget (no props explosion) ────────────────────────────
const DailyPathWidget: React.FC<{ routines: Routine[] }> = ({ routines }) => {
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 60_000);
        return () => clearInterval(t);
    }, []);

    const todayName = now.toLocaleDateString([], { weekday: 'long' });
    const todayStr = now.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

    // Only show routines relevant for today's day-of-week
    const todayShort = now.toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase();
    const todayRoutines = (routines ?? []).filter(r =>
        !r.daysActive?.length || r.daysActive.some(d => d.toLowerCase().startsWith(todayShort.slice(0, 2)))
    );

    const completed = todayRoutines.filter(r => r.isCompleted).length;

    return (
        <div className="glass-panel rounded-xl flex flex-col overflow-hidden border border-purple-500/20 h-full">
            {/* Header */}
            <div className="p-4 border-b border-white/5 shrink-0">
                <div className="flex items-center gap-2 mb-1">
                    <Clock size={14} className="text-purple-400" />
                    <span className="text-[10px] font-pixel text-purple-300 uppercase tracking-widest">Daily Path</span>
                </div>
                <div className="flex items-baseline gap-2">
                    <span className="text-lg font-mono text-white font-bold tracking-widest">
                        {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono uppercase animate-pulse">Now</span>
                </div>
                <div className="text-[10px] text-gray-500 font-mono mt-0.5">{todayName}, {todayStr}</div>

                {/* Progress bar */}
                {todayRoutines.length > 0 && (
                    <div className="mt-3">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-[9px] text-gray-500 font-mono">{completed}/{todayRoutines.length} completed</span>
                            <span className="text-[9px] text-purple-400 font-mono">
                                {Math.round((completed / todayRoutines.length) * 100)}%
                            </span>
                        </div>
                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${(completed / todayRoutines.length) * 100}%` }}
                                transition={{ duration: 0.8, ease: 'easeOut' }}
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Ritual list */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2 min-h-0">
                {todayRoutines.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center py-8">
                        <Clock size={28} className="text-gray-700 mb-3" />
                        <p className="text-gray-600 font-mono text-xs">No rituals for today.</p>
                        <Link
                            to="/rituals"
                            className="mt-3 text-[10px] text-purple-500 hover:text-purple-300 font-pixel transition-colors underline underline-offset-2"
                        >
                            Open Eternal Codex →
                        </Link>
                    </div>
                ) : (
                    todayRoutines.map(routine => {
                        const isHidden = routine.isHiddenToday;
                        const isDone = routine.isCompleted;
                        const isActive = routine.isCurrentlyActive && !isDone && !isHidden;

                        return (
                            <motion.div
                                key={routine.id}
                                layout
                                className={clsx(
                                    'relative px-3 py-2.5 rounded-lg border transition-all',
                                    isHidden
                                        ? 'bg-gray-900/20 border-white/5 opacity-35'
                                        : isDone
                                            ? 'bg-green-900/10 border-green-500/20 opacity-60'
                                            : isActive
                                                ? 'bg-purple-900/20 border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.15)]'
                                                : 'bg-white/3 border-white/5 hover:bg-white/5'
                                )}
                            >
                                <div className="flex items-start gap-2">
                                    {/* Status icon */}
                                    <div className="mt-0.5 shrink-0">
                                        {isDone
                                            ? <CheckCircle2 size={14} className="text-green-500" />
                                            : isActive
                                                ? <div className="w-3.5 h-3.5 rounded-full border-2 border-purple-400 flex items-center justify-center">
                                                    <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse" />
                                                </div>
                                                : <Circle size={14} className="text-gray-700" />
                                        }
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <p className={clsx(
                                            'text-xs font-display truncate',
                                            isDone ? 'line-through text-gray-500' : isActive ? 'text-purple-200' : 'text-gray-300',
                                            isHidden && 'text-gray-600'
                                        )}>
                                            {routine.title}
                                        </p>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <span className="text-[9px] text-gray-600 font-mono">
                                                {routine.startTime} – {routine.endTime}
                                            </span>
                                            {isHidden && (
                                                <span className="text-[9px] text-gray-700 font-pixel">🙈 skipped</span>
                                            )}
                                            {!isHidden && !isDone && (
                                                <>
                                                    <span className="text-[9px] text-blue-500/70">+{routine.xpReward}xp</span>
                                                    <span className="text-[9px] text-yellow-600/70">+{routine.goldReward}g</span>
                                                </>
                                            )}
                                            {isActive && (
                                                <span className="text-[9px] text-purple-400 font-pixel animate-pulse">ACTIVE</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })
                )}
            </div>

            {/* Footer CTA */}
            <div className="p-3 border-t border-white/5 shrink-0">
                <Link
                    to="/rituals"
                    className="block w-full text-center text-[10px] font-pixel text-gray-500 hover:text-purple-400 transition-colors uppercase tracking-widest py-1"
                >
                    Open Full Daily Path →
                </Link>
            </div>
        </div>
    );
};

// ── Main Dashboard ─────────────────────────────────────────────────────────────
export const Dashboard: React.FC<DashboardProps> = ({ userStats, tasks, routines, onOpenShop }) => {
    const [quote, setQuote] = useState('');

    useEffect(() => {
        setQuote(getRandomMotivationalQuote());
    }, []);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tasksCreatedToday = tasks.filter(t => t.createdAt >= today.getTime());
    const relevantTasks = tasksCreatedToday.length > 0 ? tasksCreatedToday : tasks.slice(0, 5);

    const completedToday = relevantTasks.filter(t => t.completed).length;
    const totalToday = relevantTasks.length;
    const progressPercent = totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;

    const slimesDefeated = relevantTasks.filter(t => t.completed && t.monsterType === 'slime').length;
    const dragonsSighted = relevantTasks.filter(t => !t.completed && t.monsterType === 'dragon').length;

    return (
        <div className="space-y-6 pb-20">

            {/* Greeting */}
            <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="font-pixel text-2xl text-white">
                    Welcome back, Hero <span className="text-primary">{userStats.name}</span>.
                </h1>
                <p className="text-xs font-mono text-gray-500 mt-1 italic">"{quote}"</p>
            </motion.div>

            {/* 3-column grid */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">

                {/* ── Left 2 cols ── */}
                <div className="lg:col-span-2 flex flex-col gap-5">

                    {/* Town Square */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-panel p-6 rounded-xl relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Trophy size={90} />
                        </div>
                        <h2 className="text-xl text-primary font-pixel mb-0.5">Town Square</h2>
                        <p className="text-[10px] text-gray-400 font-mono mb-4 uppercase tracking-widest">Daily Briefing</p>

                        <div className="space-y-3 relative z-10">
                            <div className="flex justify-between items-end border-b border-white/5 pb-2">
                                <span className="text-gray-400 text-sm">VITALITY</span>
                                <span className="text-xl font-bold text-game-green">
                                    {userStats.hp}/{userStats.maxHp}
                                    <span className="text-xs text-gray-500 font-normal ml-1">HP</span>
                                </span>
                            </div>

                            <div className="flex justify-between items-end border-b border-white/5 pb-2">
                                <span className="text-gray-400 text-sm">COFFERS</span>
                                <span className="text-xl font-bold text-game-gold">
                                    {userStats.gold}
                                    <span className="text-xs text-gray-500 font-normal ml-1">GP</span>
                                </span>
                            </div>

                            <div className="p-3 bg-white/5 rounded-lg border border-white/5">
                                <div className="flex items-center gap-2 mb-1">
                                    <Sparkles size={12} className="text-yellow-400" />
                                    <span className="text-xs font-pixel text-gray-300">Quest Log Update</span>
                                </div>
                                <p className="text-xs text-gray-400">The dungeon is {progressPercent}% cleared today.</p>
                                <p className="text-xs text-gray-400">{slimesDefeated} Slimes defeated. {dragonsSighted} Dragon sighted.</p>
                            </div>
                        </div>
                    </motion.div>

                    {/* CTAs */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="flex flex-col gap-4"
                    >
                        <Link
                            to="/quests"
                            className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-purple-900/50 to-blue-900/50 border border-primary/30 p-6 flex items-center justify-between hover:border-primary transition-all hover:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                        >
                            <div className="z-10">
                                <h3 className="text-2xl font-pixel text-white mb-1 group-hover:text-primary transition-colors">
                                    VISIT THE BOUNTY BOARD
                                </h3>
                                <p className="text-xs text-blue-200 font-mono uppercase tracking-wider">Slay your chores</p>
                            </div>
                            <div className="bg-primary/20 p-4 rounded-full group-hover:scale-110 group-hover:rotate-12 transition-transform">
                                <Sword size={32} className="text-white" />
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                        </Link>

                        <div className="flex gap-4">
                            <Link
                                to="/profile"
                                className="flex-1 glass-panel rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-white/5 transition-colors border border-white/5 hover:border-white/20 group"
                            >
                                <User className="text-gray-400 group-hover:text-white transition-colors" />
                                <span className="text-xs font-pixel text-gray-500 group-hover:text-white">Hero Citadel</span>
                            </Link>
                            <div className="flex-1 glass-panel rounded-xl p-4 flex flex-col items-center justify-center gap-2 opacity-40 cursor-not-allowed border border-white/5">
                                <Scroll className="text-gray-600" />
                                <span className="text-xs font-pixel text-gray-600">Map (Locked)</span>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* ── Right col: Daily Path ── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="lg:col-span-1 h-full"
                    style={{ minHeight: '520px' }}
                >
                    <DailyPathWidget routines={routines} />
                </motion.div>

            </section>

            {/* ── Bazaar – full width below the grid ── */}
            <motion.button
                onClick={onOpenShop}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="w-full hidden md:flex py-4 px-6 glass-panel border border-purple-500/30 hover:border-purple-500/60 bg-purple-900/10 hover:bg-purple-900/20 items-center justify-center gap-3 group transition-all rounded-xl"
            >
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                    <ShoppingBag size={20} />
                </div>
                <div className="text-left">
                    <p className="font-pixel text-xs text-purple-300">The Bazaar</p>
                    <p className="text-[10px] text-gray-400">Spend your gold</p>
                </div>
            </motion.button>

        </div>
    );
};
