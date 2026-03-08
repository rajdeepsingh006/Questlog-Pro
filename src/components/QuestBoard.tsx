import React, { useState } from 'react';
import { TaskItem } from './TaskItem';
import type { Task, Difficulty } from '../types';
import { Plus, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { getSassyQuote } from '../utils/sassyAI';

interface QuestBoardProps {
    tasks: Task[];
    addTask: (title: string, difficulty: Difficulty, isUrgent: boolean, dueDate?: number) => void;
    completeTask: (id: string) => void;
    deleteTask: (id: string) => void;
}

export const QuestBoard: React.FC<QuestBoardProps> = ({ tasks, addTask, completeTask, deleteTask }) => {
    const [title, setTitle] = useState('');
    const [difficulty, setDifficulty] = useState<Difficulty>('easy');
    const [isUrgent, setIsUrgent] = useState(false);
    const [toast, setToast] = useState<{ message: string, visible: boolean, type: Difficulty | 'fail' }>({ message: '', visible: false, type: 'easy' });

    const showToast = (difficulty: Difficulty) => {
        const quote = getSassyQuote(difficulty);
        setToast({ message: quote, visible: true, type: difficulty });
        setTimeout(() => setToast(prev => ({ ...prev, visible: false })), 4000);
    };

    const handleComplete = (id: string) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            showToast(task.difficulty);
        }
        completeTask(id);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;
        addTask(title, difficulty, isUrgent);
        setTitle('');
        setDifficulty('easy');
        setIsUrgent(false);
    };

    const getDifficultyLabel = (d: Difficulty) => {
        switch (d) {
            case 'easy': return 'Tier I: Nuisance';
            case 'medium': return 'Tier II: Elite Combat';
            case 'hard': return 'Tier III: Boss Encounter';
        }
    };

    return (
        <div className="h-full flex flex-col space-y-4 relative">
            {/* Toast Notification */}
            <AnimatePresence>
                {toast.visible && (
                    <motion.div
                        initial={{ opacity: 0, y: -50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.9 }}
                        className={clsx(
                            "absolute top-0 left-0 right-0 z-50 p-4 rounded-xl border-2 shadow-2xl mx-auto w-11/12 max-w-md pointer-events-none backdrop-blur-xl transition-all",
                            toast.type === 'easy' && "bg-blue-900/90 border-blue-400 text-blue-100 shadow-[0_0_30px_rgba(59,130,246,0.6)]",
                            toast.type === 'medium' && "bg-yellow-900/90 border-yellow-400 text-yellow-100 shadow-[0_0_30px_rgba(234,179,8,0.6)]",
                            toast.type === 'hard' && "bg-red-900/90 border-red-400 text-red-100 shadow-[0_0_40px_rgba(239,68,68,0.8)] animate-pulse-slow"
                        )}
                    >
                        <div className="flex items-start gap-3">
                            <span className="text-2xl">
                                {toast.type === 'easy' ? '🧙‍♂️' : toast.type === 'medium' ? '⚔️' : '🐉'}
                            </span>
                            <div>
                                <h4 className="font-pixel text-xs uppercase opacity-70 mb-1">
                                    {toast.type === 'easy' ? 'Pity Praise' : toast.type === 'medium' ? 'Reluctant Respect' : 'LEGENDARY HYPE'}
                                </h4>
                                <p className="font-display text-sm font-medium leading-relaxed">"{toast.message}"</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-sm font-pixel text-gray-400 uppercase tracking-widest">CURRENT BOUNTIES</h2>
                <div className="text-xs bg-primary/20 text-primary px-2 py-1 rounded border border-primary/30">
                    {tasks.filter(t => !t.completed).length} ACTIVE
                </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2 flex flex-col">
                <AnimatePresence mode="popLayout">
                    {tasks.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex-1 flex flex-col items-center justify-center text-center text-gray-500 min-h-[50vh]"
                        >
                            <div className="text-6xl opacity-50 mb-4 animate-float">🕊️</div>
                            <p className="font-pixel text-sm text-primary/60 mb-2">Peace returns to the realm...</p>
                            <p className="text-xs text-gray-600 max-w-xs mx-auto">"Enjoy your rest, Hero. The monsters are sleeping."</p>
                        </motion.div>
                    ) : (
                        tasks.map(task => (
                            <TaskItem
                                key={task.id}
                                task={task}
                                onComplete={() => handleComplete(task.id)}
                                onDelete={deleteTask}
                                difficultyLabel={getDifficultyLabel(task.difficulty)}
                            />
                        ))
                    )}
                </AnimatePresence>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 pt-6 border-t border-white/10 bg-slate-900/50 p-4 rounded-xl backdrop-blur-sm shadow-xl">
                <div className="relative mb-4 group">
                    <input
                        type="text"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="Post a new bounty..."
                        className="w-full bg-black/40 border border-white/10 rounded-lg p-3 pl-4 text-sm focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none text-white placeholder-gray-600 transition-all shadow-inner group-hover:border-white/20 font-display"
                    />
                </div>

                <div className="space-y-4">
                    <div className="flex gap-2 p-1 bg-black/20 rounded-lg overflow-x-auto">
                        {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                            <button
                                key={d}
                                type="button"
                                onClick={() => setDifficulty(d)}
                                className={clsx(
                                    "flex-1 text-[10px] py-3 rounded-md uppercase font-bold tracking-wide transition-all border relative overflow-hidden group",
                                    difficulty === d
                                        ? d === 'easy' ? "bg-blue-500/20 text-blue-300 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                                            : d === 'medium' ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/50 shadow-[0_0_15px_rgba(234,179,8,0.3)]"
                                                : "bg-red-500/20 text-red-300 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]"
                                        : "bg-transparent text-gray-500 border-transparent hover:text-gray-300 hover:bg-white/5"
                                )}
                            >
                                <span className="relative z-10">{getDifficultyLabel(d).split(': ')[1]}</span>
                                {difficulty === d && <div className="absolute inset-0 bg-white/5 animate-pulse-slow" />}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <button
                            type="button"
                            onClick={() => setIsUrgent(!isUrgent)}
                            className={clsx(
                                "flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-all text-xs font-pixel uppercase flex-1 justify-center",
                                isUrgent
                                    ? "border-red-500 bg-red-900/40 text-red-200 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse"
                                    : "border-white/10 bg-black/20 text-gray-500 hover:border-white/30 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <Flame size={14} className={isUrgent ? "fill-red-500 text-red-500" : "text-gray-600"} />
                            {isUrgent ? "CRITICAL THREAT !!" : "Normal Threat"}
                        </button>

                        <button
                            type="submit"
                            className="bg-primary hover:bg-primary/80 text-white p-2 rounded-lg shadow-[0_0_15px_rgba(168,85,247,0.4)] active:scale-95 transition-all flex items-center justify-center gap-2 px-4"
                        >
                            <span className="font-pixel text-[10px] uppercase">Post Bounty</span>
                            <Plus size={16} />
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};
