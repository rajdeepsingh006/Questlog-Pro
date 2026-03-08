import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import { Loader2, Scroll, User } from 'lucide-react';
import clsx from 'clsx';
import confetti from 'canvas-confetti';

interface OnboardingProps {
    userId: string;
    onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ userId, onComplete }) => {
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!username.trim()) return;

        setLoading(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    username: username,
                    onboarding_complete: true
                })
                .eq('id', userId);

            if (error) throw error;

            // Celebration
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });

            onComplete();
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Failed to register hero name. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 font-sans text-white relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
            <div className="absolute inset-0 z-0 bg-gradient-to-b from-purple-900/10 to-transparent pointer-events-none"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative z-10 w-full max-w-md"
            >
                <div className="glass-panel p-8 rounded-2xl border border-purple-500/30 shadow-[0_0_50px_rgba(168,85,247,0.15)]">
                    <div className="text-center mb-8">
                        <motion.div
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="w-20 h-20 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-purple-500/30 ring-4 ring-purple-500/5"
                        >
                            <Scroll size={40} className="text-purple-400" />
                        </motion.div>
                        <h1 className="font-pixel text-2xl md:text-3xl text-white mb-2 text-glow">Identity Registration</h1>
                        <p className="text-gray-400 font-mono text-xs md:text-sm">
                            Every hero needs a name. What shall be etched in the chronicles?
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-pixel uppercase tracking-widest text-purple-300 ml-1">
                                Hero Alias
                            </label>
                            <div className="relative group">
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    maxLength={20}
                                    placeholder="Enter your name..."
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 pl-12 text-white placeholder-gray-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-display text-lg shadow-inner"
                                    autoFocus
                                />
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-purple-400 transition-colors" size={20} />
                            </div>
                            <p className="text-[10px] text-gray-600 text-right font-mono">
                                {username.length}/20 chars
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !username.trim()}
                            className={clsx(
                                "w-full py-4 rounded-xl font-pixel uppercase tracking-widest text-sm transition-all transform active:scale-95 shadow-lg",
                                loading || !username.trim()
                                    ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                                    : "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-500/25 hover:shadow-purple-500/40"
                            )}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <Loader2 className="animate-spin" size={16} /> Minting Identity...
                                </span>
                            ) : (
                                "Begin Adventure"
                            )}
                        </button>
                    </form>
                </div>

                <div className="mt-8 text-center opacity-40">
                    <p className="font-pixel text-[8px] text-white/50 uppercase tracking-[0.2em]">
                        System v2.0 // Procrastination RPG
                    </p>
                </div>
            </motion.div>
        </div>
    );
};
