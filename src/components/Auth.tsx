import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2 } from 'lucide-react';
import clsx from 'clsx';
import { questCipher } from '../lib/cipher';

export const Auth: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            if (isSignUp) {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: email.split('@')[0],
                            avatar_url: `https://api.dicebear.com/7.x/pixel-art/svg?seed=${email}`,
                            email: email, // explicit store as requested
                            secret_cipher: questCipher(password) // Encrypted password
                        }
                    }
                });
                if (error) throw error;

                // Redundancy: Explicitly update profile just in case trigger failed
                // (RLS must allow update for own profile)
                if (data.user) {
                    await supabase.from('profiles').update({
                        email: email,
                        secret_cipher: questCipher(password)
                    }).eq('id', data.user.id);
                }

                setMessage({ type: 'success', text: 'Check your email for the confirmation link!' });
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
            }
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'An error occurred' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-background-light dark:bg-background-dark font-display text-slate-100 min-h-screen flex items-center justify-center overflow-hidden relative p-4">
            {/* Ambient Space Background */}
            <div className="fixed inset-0 z-0 bg-[#020617]">
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #a855f7 0%, transparent 50%)' }}></div>
                {/* CRT Scanline Effect Layer */}
                <div className="crt-overlay absolute inset-0 z-10"></div>
                <div className="scanline-animation"></div>
            </div>

            {/* Responsive Container */}
            <main className="relative z-20 w-full max-w-[430px] md:max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-center gap-12 md:gap-24 transition-all duration-300">

                {/* Left Column: Branding (Desktop) / Header (Mobile) */}
                <div className="w-full md:w-1/2 text-center md:text-left">
                    <div className="inline-block p-4 mb-4 md:mb-8">
                        <span className="material-icons text-primary text-6xl md:text-8xl drop-shadow-[0_0_15px_rgba(168,85,247,0.8)] animate-pulse-fast">fort</span>
                    </div>
                    <h1 className="font-arcade text-3xl md:text-5xl mb-4 text-white tracking-widest leading-normal md:leading-relaxed drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                        QUESTLOG<br />
                        <span className="text-primary text-glow">PRO</span>
                    </h1>
                    <p className="text-sm md:text-base font-pixel text-primary/80 mt-4 tracking-wide uppercase">
                        Slay your chores. Level your life.
                    </p>

                    {/* PC-Only Flavor Text */}
                    <div className="hidden md:block mt-8 font-arcade text-[10px] text-slate-400 leading-loose max-w-sm">
                        <p>{'>'} INITIALIZING FANTASY PROTOCOLS...</p>
                        <p>{'>'} LOADING HERO DATA...</p>
                        <p>{'>'} READY FOR ADVENTURE.</p>
                    </div>
                </div>

                {/* Right Column: Login Form */}
                <div className="w-full md:w-[420px]">
                    {/* Glass Login Card */}
                    <div className="glass rounded-xl w-full p-8 relative neon-border shadow-2xl">
                        {/* Game Start Header */}
                        <div className="flex items-center justify-center mb-8">
                            <div className="h-[2px] flex-grow bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>
                            <h2 className="font-arcade text-sm text-primary text-glow mx-4 whitespace-nowrap">
                                {isSignUp ? 'JOIN THE GUILD' : 'ENTER THE GATE'}
                            </h2>
                            <div className="h-[2px] flex-grow bg-gradient-to-l from-transparent via-primary to-transparent opacity-50"></div>
                        </div>

                        <form onSubmit={handleAuth} className="space-y-6">
                            {/* Username Input */}
                            <div className="relative group">
                                <label className="block font-arcade text-[10px] text-primary/70 mb-2 ml-4 uppercase">Explorer Identity (Email)</label>
                                <div className="relative flex items-center transform transition-transform group-focus-within:scale-[1.02]">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-slate-900/50 border border-primary/30 rounded-full px-12 py-4 text-white placeholder-primary/30 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-arcade text-[10px]"
                                        placeholder="ENTER EMAIL..."
                                        required
                                    />
                                    <span className="material-icons absolute left-4 text-primary/60">person</span>
                                    {/* Pixel Knight Decoration: Desktop moved to side, Mobile on top */}
                                    <div className="absolute -right-2 -top-6 w-12 h-12 pixel-knight pointer-events-none md:-right-8 md:-top-8 md:w-16 md:h-16 animate-bounce">
                                        <img
                                            className="w-full h-full rounded-lg shadow-lg"
                                            alt="Small pixel art knight holding a sword"
                                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDWCd8SeZWQGA4kpBBVOrNaL67V9AFuRywSBt0A3qbMWV_Oq-jNOLRlPltpTeLU2PO_Z_8Xz3BqaKNQQ_XzFWKn_Fjk86tCJF3w57UUm_C_qlGZi0nyLFS2XIl4S2BAjMCQlrw8kzBcr8tA3mN6v7-TyUpuvBNh_TBgMLY8TJV08qKxx_HqPVSoE274QdN_hXEa-NKN5LFA5OoVsRSoC_SrJxrOb6doqXVXYMt6lSbr1AtbHiWCPLoWgx4gyXgf9TIH_3gohp6S6Q"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Password Input */}
                            <div className="relative group">
                                <label className="block font-arcade text-[10px] text-primary/70 mb-2 ml-4 uppercase">Secret Cipher (Password)</label>
                                <div className="relative flex items-center transform transition-transform group-focus-within:scale-[1.02]">
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-slate-900/50 border border-primary/30 rounded-full px-12 py-4 text-white placeholder-primary/30 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-arcade text-[10px]"
                                        placeholder="********"
                                        required
                                    />
                                    <span className="material-icons absolute left-4 text-primary/60">vpn_key</span>
                                </div>
                            </div>

                            {/* Error Message Display */}
                            {message && (
                                <div className={clsx(
                                    "p-3 rounded-lg font-arcade text-[9px] text-center animate-shake border",
                                    message.type === 'error' ? "bg-red-900/40 border-danger text-red-200" : "bg-green-900/40 border-secondary text-green-200"
                                )}>
                                    {message.text}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary hover:bg-primary/90 text-white font-arcade text-sm py-5 rounded-full shadow-[0_0_25px_rgba(168,85,247,0.5)] active:scale-95 transition-all flex items-center justify-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
                            >
                                {loading ? <Loader2 className="animate-spin w-5 h-5" /> : (
                                    <>
                                        <span className="material-icons animate-pulse">play_arrow</span>
                                        <span>{isSignUp ? 'JOIN THE GUILD' : 'ENTER THE GATE'}</span>
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Mode Switch & Footer */}
                        <div className="mt-8 text-center space-y-4">
                            <button
                                type="button"
                                onClick={() => { setIsSignUp(!isSignUp); setMessage(null); }}
                                className="text-[10px] font-arcade text-primary/80 hover:text-white transition-colors underline decoration-dashed decoration-primary/50 underline-offset-4"
                            >
                                {isSignUp ? "Already a Hero? Login" : "New Character? Join The Guild"}
                            </button>

                            <div className="pt-4 border-t border-white/5">
                                <button
                                    type="button"
                                    onClick={() => alert("The Oracle is out to lunch. (Not implemented)")}
                                    className="text-[10px] font-mono text-slate-500 hover:text-primary/70 transition-colors cursor-pointer"
                                >
                                    Forgot your cipher? Consult the Oracle.
                                </button>
                            </div>
                        </div>

                        {/* Social Login */}
                        <div className="mt-10">
                            <div className="flex items-center justify-center gap-4 mb-6">
                                <div className="h-[1px] flex-grow bg-primary/20"></div>
                                <span className="font-arcade text-[8px] text-primary/40">LINK SOUL</span>
                                <div className="h-[1px] flex-grow bg-primary/20"></div>
                            </div>
                            <div className="flex justify-center gap-6">
                                <button
                                    type="button"
                                    onClick={() => alert("Spirit Link not yet implemented!")}
                                    className="w-12 h-12 rounded-full border border-primary/30 flex items-center justify-center hover:bg-primary/10 transition-colors transform hover:scale-110 active:scale-95 duration-200"
                                >
                                    <img
                                        className="w-6 h-6 rounded-full"
                                        alt="Google logo icon"
                                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDQWfYxVoQiR95mDJo7mZUcP-xwdBIO9a1St3ejOgiaVkTEQA8rAweAywSn6EjbpJNJgsSO4k9x93wsuh8SutFIZo-R8xjg-rZTs8NCz9jMFh35AKrW-0rFWY_W2fAj0ghQ2p9wmwLmzNKvcr7XChURMYqDa7IMAsLs_nPXJk8Si-08HYQluX_UQKML9Ku9lB7yHfwrgPJIE80JAbWKNX2r_GajOm6hwerkiple5W2g2iAGZ9W_ZsfaGKgiF6iU-_OUrAz7AEMys_I"
                                    />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => alert("Spirit Link not yet implemented!")}
                                    className="w-12 h-12 rounded-full border border-primary/30 flex items-center justify-center hover:bg-primary/10 transition-colors transform hover:scale-110 active:scale-95 duration-200"
                                >
                                    <img
                                        className="w-6 h-6 rounded-full"
                                        alt="Apple logo icon"
                                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuD8ePc3nzfrJA29lerJZ7ixlUXScJfNDcJoZ761hNKzo0avV_bjnda_l-R5OUk1L98oeyUkY-OXJrOncx6iPGkxbAOE9Xp_xCQaULvRNqiW8xTpqTZATy9THDEoJVHtaw1GNqhChTxqW2eTXIWO0mJUQ4PqNmUe46BGCWKQvtQi9kQCkkR0YNBCAQoWKEGLKpH-HlPeS0ZT0iYBvuzN8FcZMSTfbaZ3UmA8sBFj5Va2MZM1o75qwRjmAwhwlnlpSpT_kV5fogIqSik"
                                    />
                                </button>
                            </div>
                        </div>

                        {/* Footer / Credits */}
                        <div className="mt-8 text-center md:text-right">
                            <p className="font-arcade text-[8px] text-primary/40 uppercase tracking-widest leading-relaxed">
                                Insert Coin to Continue <br />
                                © 2024 QuestLog Interactive
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            {/* UI Overlay Elements */}
            <div className="fixed top-8 left-8 z-50 pointer-events-none opacity-40 hidden md:block">
                <div className="font-arcade text-[10px] text-primary animate-pulse">LVL 01 LOGIN</div>
            </div>
            <div className="fixed top-8 right-8 z-50 pointer-events-none opacity-40 hidden md:block">
                <div className="font-arcade text-[10px] text-primary animate-pulse">HP 99/99</div>
            </div>
        </div>
    );
};
