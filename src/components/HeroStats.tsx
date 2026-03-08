import React from 'react';
import { Heart, Zap, Coins, Skull, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import type { UserStats } from '../types';

interface HeroStatsProps {
    stats: UserStats;
}

export const HeroStats: React.FC<HeroStatsProps> = ({ stats }) => {
    const hpPercent = (stats.hp / stats.maxHp) * 100;
    const xpPercent = (stats.currentXP / stats.nextLevelXP) * 100;

    return (
        <div className="bg-slate-900/80 backdrop-blur-md border border-purple-500/50 p-6 rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.4)] mb-6">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 border-2 border-white/20 flex items-center justify-center rounded-lg shadow-inner">
                        <span className="text-3xl filter drop-shadow-md">🧙‍♂️</span>
                    </div>
                    <div>
                        <h2 className="text-xl text-white font-bold tracking-wider drop-shadow-sm">{stats.name}</h2>
                        <p className="text-xs text-purple-300 font-mono">Lvl. {stats.level} {stats.class}</p>
                    </div>
                </div>
                <div className="flex flex-col items-end">
                    <div className="flex items-center gap-2 text-yellow-400 font-bold text-lg drop-shadow-sm">
                        <Coins size={20} className="fill-yellow-400" />
                        <span>{stats.gold}</span>
                    </div>
                    <div className="text-[10px] text-gray-400 mt-1">GP</div>
                </div>
            </div>

            <div className="space-y-4">
                {/* HP Bar */}
                <div className="w-full">
                    <div className="flex justify-between text-xs mb-1 font-bold tracking-wide items-center">
                        <span className="flex items-center gap-2 text-red-400"><Heart size={12} fill="currentColor" /> HP</span>
                        <span className="text-gray-400">{stats.hp} / {stats.maxHp}</span>
                    </div>
                    <div className="h-3 bg-gray-900/50 rounded-full overflow-hidden border border-gray-700/50 relative shadow-inner">
                        <motion.div
                            className="h-full bg-gradient-to-r from-red-600 to-red-400 shadow-[0_0_10px_rgba(239,68,68,0.6)]"
                            initial={{ width: 0 }}
                            animate={{ width: `${hpPercent}%` }}
                            transition={{ ease: "easeOut", duration: 0.5 }}
                        />
                    </div>
                </div>

                {/* XP Bar */}
                <div className="w-full">
                    <div className="flex justify-between text-xs mb-1 font-bold tracking-wide items-center">
                        <span className="flex items-center gap-2 text-purple-400"><Zap size={12} fill="currentColor" /> XP</span>
                        <span className="text-gray-400">{stats.currentXP} / {stats.nextLevelXP}</span>
                    </div>
                    <div className="h-3 bg-gray-900/50 rounded-full overflow-hidden border border-gray-700/50 relative shadow-inner">
                        <motion.div
                            className="h-full bg-gradient-to-r from-purple-600 to-blue-500 shadow-[0_0_10px_rgba(168,85,247,0.6)]"
                            initial={{ width: 0 }}
                            animate={{ width: `${xpPercent}%` }}
                            transition={{ ease: "easeOut", duration: 0.5 }}
                        />
                    </div>
                </div>
            </div>

            {/* Inventory / Equipment Preview (Simple visual for now) */}
            <div className="mt-6 pt-4 border-t border-white/10 flex gap-4 overflow-x-auto pb-2">
                <div className="flex flex-col items-center gap-1 min-w-[3rem]">
                    <div className="w-10 h-10 bg-black/40 border border-white/10 rounded flex items-center justify-center text-gray-500">
                        <Skull size={18} />
                    </div>
                    <span className="text-[9px] text-gray-500 uppercase">{stats.equipped.weapon}</span>
                </div>
                <div className="flex flex-col items-center gap-1 min-w-[3rem]">
                    <div className="w-10 h-10 bg-black/40 border border-white/10 rounded flex items-center justify-center text-gray-500">
                        <Shield size={18} />
                    </div>
                    <span className="text-[9px] text-gray-500 uppercase">{stats.equipped.armor}</span>
                </div>
            </div>
        </div>
    );
};
