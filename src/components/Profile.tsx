import React from 'react';
import type { UserStats, Task, Item } from '../types';
import { motion } from 'framer-motion';
import { Shield, Sword, GraduationCap, Trophy, Brain } from 'lucide-react'; // Added icons
import clsx from 'clsx';
import { supabase } from '../lib/supabase';
import { SHOP_ITEMS } from '../data/items';

interface ProfileProps {
    userStats: UserStats;
    tasks: Task[];
    equipItem: (item: Item) => void;
}

export const Profile: React.FC<ProfileProps> = ({ userStats, tasks, equipItem }) => {
    // Generate empty slots for inventory grid (4x4 = 16 slots)
    // Map inventory IDs to actual Item objects
    const inventoryItems = userStats.inventory.map(id => SHOP_ITEMS.find(i => i.id === id)).filter(Boolean) as Item[];
    const inventorySlots = Array.from({ length: 16 }).map((_, i) => inventoryItems[i] || null);

    // Calculate Stats
    const monstersVanquished = tasks.filter(t => t.completed).length;

    const daysInRealm = Math.max(1, Math.floor((Date.now() - (userStats.joinDate || Date.now())) / (1000 * 60 * 60 * 24)));

    // Calculate Streak (Simplified)
    const calculateStreak = () => {
        return Math.min(daysInRealm, Math.floor(monstersVanquished / 2));
    };
    const streak = calculateStreak();

    // Get equipped items
    const equippedWeapon = SHOP_ITEMS.find(i => i.id === userStats.equipped.weapon);
    const equippedArmor = SHOP_ITEMS.find(i => i.id === userStats.equipped.armor);
    const equippedHead = SHOP_ITEMS.find(i => i.id === userStats.equipped.headgear);

    return (
        <div className="h-full flex flex-col md:flex-row gap-6">
            {/* Left: Hero Preview */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="md:w-1/3 glass-panel rounded-xl p-6 flex flex-col items-center justify-between border-primary/20 relative overflow-hidden"
            >
                {/* Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

                <div className="relative z-10 w-full flex flex-col items-center">
                    <h2 className="text-2xl font-pixel text-center text-white mb-2">{userStats.name}</h2>
                    <p className="text-center text-primary font-mono text-xs uppercase tracking-[0.2em] mb-8">
                        Level {userStats.level} {userStats.class}
                    </p>

                    <div className="relative w-48 h-48 bg-black/40 rounded-full border-4 border-white/10 flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(168,85,247,0.3)] group">
                        <img
                            src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${userStats.name}`}
                            alt="Avatar"
                            className="w-32 h-32 image-pixelated animate-bounce-slow group-hover:scale-110 transition-transform duration-500"
                        />
                        {/* Level Badge */}
                        <div className="absolute -bottom-2 bg-primary text-white font-bold font-pixel px-3 py-1 rounded-full text-xs border border-white/20 shadow-lg">
                            LVL {userStats.level}
                        </div>
                    </div>

                    <div className="w-full space-y-4">
                        <div className="glass-panel p-3 rounded-lg flex items-center gap-3 bg-black/40 border-white/5">
                            <div className="p-2 bg-red-500/20 rounded-md border border-red-500/30"><Sword size={16} className="text-red-400" /></div>
                            <div className="flex-1">
                                <p className="text-[10px] text-gray-500 uppercase tracking-wider">Main Hand</p>
                                <p className="text-sm font-bold text-white capitalize text-shadow-sm">{equippedWeapon?.name || 'Fists'}</p>
                            </div>
                        </div>
                        <div className="glass-panel p-3 rounded-lg flex items-center gap-3 bg-black/40 border-white/5">
                            <div className="p-2 bg-blue-500/20 rounded-md border border-blue-500/30"><Shield size={16} className="text-blue-400" /></div>
                            <div className="flex-1">
                                <p className="text-[10px] text-gray-500 uppercase tracking-wider">Armor</p>
                                <p className="text-sm font-bold text-white capitalize text-shadow-sm">{equippedArmor?.name || 'Rags'}</p>
                            </div>
                        </div>
                        <div className="glass-panel p-3 rounded-lg flex items-center gap-3 bg-black/40 border-white/5">
                            <div className="p-2 bg-purple-500/20 rounded-md border border-purple-500/30"><Brain size={16} className="text-purple-400" /></div>
                            <div className="flex-1">
                                <p className="text-[10px] text-gray-500 uppercase tracking-wider">Headgear</p>
                                <p className="text-sm font-bold text-white capitalize text-shadow-sm">{equippedHead?.name || 'None'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => supabase.auth.signOut()}
                    className="w-full mt-auto pt-6 text-xs text-red-400 hover:text-red-300 transition-colors uppercase font-pixel tracking-widest opacity-60 hover:opacity-100 flex items-center justify-center gap-2"
                >
                    [ RETREAT TO REAL WORLD ]
                </button>
            </motion.div>

            {/* Right: Inventory & Stats */}
            <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="flex-1 flex flex-col gap-6"
            >
                {/* Stats Grid */}
                <h3 className="font-pixel text-lg text-primary flex items-center gap-2">
                    Hero Ledger <div className="h-[1px] flex-1 bg-primary/20"></div>
                </h3>

                <div className="grid grid-cols-3 gap-4">
                    <div className="glass-panel p-4 rounded-xl text-center group hover:bg-white/5 transition-colors border-white/5 hover:border-red-500/30 min-h-[120px] flex flex-col justify-center">
                        <div className="w-10 h-10 mx-auto mb-2 bg-red-500/10 rounded-full flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform">
                            <Sword size={20} />
                        </div>
                        <h3 className="font-pixel text-[10px] uppercase text-gray-400 mb-1">Monsters Vanquished</h3>
                        <p className="text-xl font-bold text-white">{monstersVanquished}</p>
                    </div>
                    <div className="glass-panel p-4 rounded-xl text-center group hover:bg-white/5 transition-colors border-white/5 hover:border-green-500/30 min-h-[120px] flex flex-col justify-center">
                        <div className="w-10 h-10 mx-auto mb-2 bg-green-500/10 rounded-full flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform">
                            <Trophy size={20} />
                        </div>
                        <h3 className="font-pixel text-[10px] uppercase text-gray-400 mb-1">Battle Hardened</h3>
                        <p className="text-xl font-bold text-white">{streak} <span className="text-xs font-normal text-gray-500">Days</span></p>
                    </div>
                    <div className="glass-panel p-4 rounded-xl text-center group hover:bg-white/5 transition-colors border-white/5 hover:border-blue-500/30 min-h-[120px] flex flex-col justify-center">
                        <div className="w-10 h-10 mx-auto mb-2 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                            <GraduationCap size={20} />
                        </div>
                        <h3 className="font-pixel text-[10px] uppercase text-gray-400 mb-1">Days in Realm</h3>
                        <p className="text-xl font-bold text-white">{daysInRealm}</p>
                    </div>
                </div>

                {/* Inventory Grid */}
                <div className="flex-1 glass-panel rounded-xl p-6 border-white/10 flex flex-col">
                    <h3 className="font-pixel text-sm text-gray-400 mb-4 uppercase flex justify-between items-center">
                        THE ARMORY <span>{userStats.inventory.length}/16</span>
                    </h3>
                    <div className="grid grid-cols-4 gap-3">
                        {inventorySlots.map((item, index) => {
                            const isEquipped = item && (
                                userStats.equipped.weapon === item.id ||
                                userStats.equipped.armor === item.id ||
                                userStats.equipped.headgear === item.id
                            );

                            return (
                                <div
                                    key={index}
                                    className={clsx(
                                        "aspect-square rounded-lg border-2 flex items-center justify-center relative group transition-all",
                                        item
                                            ? "bg-white/5 border-primary/30 hover:border-primary hover:bg-primary/10 cursor-pointer"
                                            : "bg-black/20 border-white/5",
                                        isEquipped && "ring-2 ring-yellow-400 border-yellow-400 bg-yellow-400/10"
                                    )}
                                    title={item?.name || "Empty Slot"}
                                    onClick={() => {
                                        if (item) equipItem(item);
                                    }}
                                >
                                    {item && (
                                        <>
                                            <div className="w-[80%] h-[80%] flex items-center justify-center">
                                                <img src={item.spriteUrl} alt={item.name} className="max-w-full max-h-full object-contain filter drop-shadow-lg" />
                                            </div>
                                            {isEquipped && <div className="absolute top-1 right-1 w-2 h-2 bg-yellow-400 rounded-full shadow-glow"></div>}

                                            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-black/90 px-3 py-1 rounded text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-white/20 z-20 shadow-xl backdrop-blur-sm flex flex-col items-center">
                                                <span className="font-bold text-white">{item.name}</span>
                                                <span className="text-primary text-[9px] uppercase tracking-wider">Click to Equip</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
