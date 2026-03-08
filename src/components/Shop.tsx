import React, { useState } from 'react';
import { SHOP_ITEMS } from '../data/items';
import type { Item, UserStats } from '../types';
import { motion } from 'framer-motion';
import { Coins, ShoppingBag, Shield, Sword, Sparkles, Brain, Zap } from 'lucide-react';
import clsx from 'clsx';
import confetti from 'canvas-confetti';

interface ShopProps {
    userStats: UserStats;
    buyItem: (item: Item) => Promise<boolean>;
    onClose: () => void;
}

export const Shop: React.FC<ShopProps> = ({ userStats, buyItem, onClose }) => {
    const [shakeGold, setShakeGold] = useState(false);
    const [merchantMessage, setMerchantMessage] = useState("Looking to upgrade from those rags? Good choice.");

    const handleBuy = async (item: Item) => {
        if (userStats.inventory.includes(item.id)) {
            setMerchantMessage("You already have that, greedy.");
            return;
        }

        const success = await buyItem(item);
        if (success) {
            confetti({
                particleCount: 50,
                spread: 60,
                origin: { y: 0.7 },
                colors: ['#FFD700', '#FFA500']
            });
            const successMessages = [
                "Pleasure doing business. Try not to break it.",
                "Excellent choice. It screams 'I am somewhat competent'.",
                "A fine addition to your collection.",
                "No refunds, by the way."
            ];
            setMerchantMessage(successMessages[Math.floor(Math.random() * successMessages.length)]);
        } else {
            setShakeGold(true);
            setTimeout(() => setShakeGold(false), 500);
            const failMessages = [
                "This isn't a charity, Hero. Come back when you're rich.",
                "I don't accept 'exposure' as payment.",
                "You can't afford that. Awkward.",
                "Go slay a dragon or something, you're broke."
            ];
            setMerchantMessage(failMessages[Math.floor(Math.random() * failMessages.length)]);
        }
    };

    const getRarityColor = (rarity: Item['rarity']) => {
        switch (rarity) {
            case 'legendary': return 'border-orange-500/50 shadow-[0_0_20px_rgba(249,115,22,0.3)] bg-orange-900/20';
            case 'rare': return 'border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.3)] bg-purple-900/20';
            case 'uncommon': return 'border-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.3)] bg-green-900/20';
            default: return 'border-white/10 bg-white/5';
        }
    };

    const getStatIcon = (stat: keyof Item['statBoost']) => {
        switch (stat) {
            case 'strength': return <Sword size={14} className="text-red-400" />;
            case 'defense': return <Shield size={14} className="text-blue-400" />;
            case 'intelligence': return <Brain size={14} className="text-purple-400" />;
            case 'hp': return <Zap size={14} className="text-yellow-400" />;
            default: return <Sparkles size={14} className="text-white" />;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
            <div className="w-full max-w-5xl h-[85vh] glass-panel border-purple-500/30 rounded-2xl flex flex-col overflow-hidden relative shadow-[0_0_50px_rgba(168,85,247,0.2)]">

                {/* Header */}
                <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/40">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-purple-500/20 border border-purple-500/50 flex items-center justify-center">
                            <ShoppingBag className="text-purple-400" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-pixel text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">THE BAZAAR</h2>
                            <p className="text-xs text-gray-400 font-mono tracking-wider">Turning gold into power since 2026</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className={clsx("flex items-center gap-2 bg-black/40 px-4 py-2 rounded-full border border-yellow-500/30 transition-transform", shakeGold && "animate-shake border-red-500 text-red-400")}>
                            <Coins className={clsx("w-5 h-5", shakeGold ? "text-red-500" : "text-yellow-400")} />
                            <span className="font-pixel text-lg text-white">{userStats.gold} GP</span>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-8 h-8 rounded-full border border-white/10 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                        >
                            ✕
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Merchant Side (Desktop) */}
                    <div className="hidden md:flex w-1/4 flex-col justify-end p-6 bg-gradient-to-r from-purple-900/10 to-transparent relative border-r border-white/5">
                        <div className="mb-8 relative">
                            {/* Dialogue Bubble */}
                            <motion.div
                                key={merchantMessage}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="absolute -top-24 left-0 right-0 bg-white text-black p-4 rounded-xl rounded-bl-none shadow-lg font-pixel text-xs leading-relaxed border-2 border-purple-500"
                            >
                                "{merchantMessage}"
                            </motion.div>

                            {/* Merchant Sprite Placeholder */}
                            <div className="w-full aspect-[3/4] bg-black/40 rounded-xl border border-white/10 relative overflow-hidden group">
                                <img
                                    src="https://api.dicebear.com/7.x/pixel-art/svg?seed=merchant&backgroundColor=1a0b2e"
                                    alt="Merchant"
                                    className="w-full h-full object-cover pixelated hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent h-20" />
                                <div className="absolute bottom-4 left-4 text-white font-pixel text-sm">
                                    THE MERCHANT
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Items Grid */}
                    <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {SHOP_ITEMS.map((item) => {
                                const isOwned = userStats.inventory.includes(item.id);
                                const canAfford = userStats.gold >= item.cost;

                                return (
                                    <motion.div
                                        key={item.id}
                                        whileHover={{ y: -5 }}
                                        className={clsx(
                                            "group relative p-4 rounded-xl border transition-all duration-300 flex flex-col gap-4",
                                            getRarityColor(item.rarity),
                                            isOwned ? "opacity-50 grayscale" : "hover:border-white/40"
                                        )}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="w-16 h-16 rounded-lg bg-black/40 border border-white/10 p-2 flex items-center justify-center relative overflow-hidden">
                                                <img src={item.spriteUrl} alt={item.name} className="w-full h-full object-contain" />
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className={clsx("font-pixel text-sm", getRarityColor(item.rarity).split(' ')[0] === 'border-orange-500/50' ? "text-orange-400" : "text-gray-400")}>
                                                    {item.rarity}
                                                </span>
                                                <div className="flex items-center gap-1 mt-1 text-yellow-400 font-bold">
                                                    <Coins size={12} />
                                                    {item.cost}
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-white mb-1">{item.name}</h3>
                                            <p className="text-xs text-gray-400 leading-relaxed min-h-[40px]">{item.description}</p>
                                        </div>

                                        <div className="flex flex-wrap gap-2 mt-auto">
                                            {Object.entries(item.statBoost).map(([stat, value]) => (
                                                <div key={stat} className="px-2 py-1 bg-black/40 rounded border border-white/10 text-[10px] uppercase flex items-center gap-1 text-gray-300">
                                                    {getStatIcon(stat as any)}
                                                    {stat}: <span className="text-green-400">+{value}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => handleBuy(item)}
                                            disabled={isOwned || (!canAfford && !isOwned)}
                                            className={clsx(
                                                "w-full py-2 rounded-lg font-pixel text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2",
                                                isOwned
                                                    ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                                                    : canAfford
                                                        ? "bg-purple-600 hover:bg-purple-500 text-white shadow-lg hover:shadow-purple-500/25 active:scale-95"
                                                        : "bg-red-900/20 border border-red-500/30 text-red-400 opacity-50 cursor-not-allowed"
                                            )}
                                        >
                                            {isOwned ? (
                                                <>
                                                    <CheckCircle2 size={14} /> Owned
                                                </>
                                            ) : (
                                                <>
                                                    {canAfford ? 'Purchase' : 'Too Expensive'}
                                                </>
                                            )}
                                        </button>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

// Helper for the icon in button
import { CheckCircle2 } from 'lucide-react';
