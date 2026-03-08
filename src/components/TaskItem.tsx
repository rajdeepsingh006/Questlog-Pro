import React, { useState } from 'react';
import { Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Task } from '../types';
import clsx from 'clsx';
// import { format } from 'date-fns'; // We'll add this later if we implemented date display

interface TaskItemProps {
    task: Task;
    onComplete: (id: string) => void;
    onDelete: (id: string) => void;
    difficultyLabel?: string;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onComplete, onDelete, difficultyLabel }) => {
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const getMonsterIcon = () => {
        switch (task.monsterType) {
            case 'slime': return <span className="text-xl">💧</span>; // Slime
            case 'skeleton': return <span className="text-xl">💀</span>; // Skeleton
            case 'dragon': return <span className="text-xl">🐉</span>; // Dragon
            default: return <span className="text-xl">👾</span>;
        }
    };

    const getDifficultyColor = (diff: string) => {
        switch (diff) {
            case 'easy': return 'text-blue-400 border-blue-500/30';
            case 'medium': return 'text-yellow-400 border-yellow-500/30';
            case 'hard': return 'text-red-400 border-red-500/30';
            default: return 'text-gray-400 border-gray-500/30';
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)", transition: { duration: 0.3 } }}
            className={clsx(
                "group relative overflow-hidden backdrop-blur-sm bg-slate-900/60 border rounded-lg p-4 mb-3 transition-all hover:bg-slate-800/80 hover:shadow-[0_0_15px_rgba(168,85,247,0.15)]",
                getDifficultyColor(task.difficulty),
                task.isUrgent ? "border-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.2)]" : "border-white/10"
            )}
        >
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    {task.completed ? (
                        showDeleteConfirm ? (
                            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2">
                                <span className="text-[10px] font-mono text-red-300">REMOVE?</span>
                                <button
                                    onClick={() => onDelete(task.id)}
                                    className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-[10px] font-bold uppercase tracking-wider"
                                >
                                    YES
                                </button>
                                <button
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="p-1 text-gray-400 hover:text-white"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                className="w-10 h-10 rounded-full border-2 border-gray-600 bg-black/40 hover:border-red-500 hover:bg-red-500/20 flex items-center justify-center transition-all group-hover:scale-105"
                                title="Remove from Board"
                            >
                                <Trash2 className="w-5 h-5 text-gray-500 group-hover:text-red-400 transition-colors" />
                            </button>
                        )
                    ) : (
                        <button
                            onClick={() => onComplete(task.id)}
                            className="w-10 h-10 rounded-full border-2 border-white/20 bg-black/40 hover:bg-green-500/20 hover:border-green-500 flex items-center justify-center transition-all group-hover:scale-105"
                            title="Complete Task"
                        >
                            <CheckCircle2 className="w-5 h-5 text-transparent group-hover:text-green-400 transition-colors" />
                        </button>
                    )}

                    <div>
                        <h3 className={clsx("font-medium text-white flex items-center gap-2", task.completed && "line-through text-gray-500")}>
                            {task.title}
                            {task.isUrgent && !task.completed && (
                                <span className="flex items-center gap-1 text-[10px] text-red-500 font-bold border border-red-500/50 px-1 rounded bg-red-500/10 animate-pulse whitespace-nowrap">
                                    <AlertTriangle size={10} />
                                    !! THREAT LEVEL: CRITICAL !!
                                </span>
                            )}
                        </h3>
                        <div className="flex items-center gap-3 mt-1">
                            <span className={clsx("text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border bg-black/30", getDifficultyColor(task.difficulty))}>
                                {difficultyLabel || task.difficulty}
                            </span>
                            <div className="flex items-center gap-1 text-[10px] text-gray-400">
                                {getMonsterIcon()}
                                <span className="capitalize">{task.monsterType}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {!task.completed && (
                    <button
                        onClick={() => onDelete(task.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-all p-2 hover:bg-red-500/10 rounded"
                        title="Abandon Quest"
                    >
                        <Trash2 size={16} />
                    </button>
                )}
            </div>

            {task.completed && (
                <div className="absolute bottom-2 right-4 flex items-center gap-1 text-[10px] text-green-500/80 font-pixel uppercase tracking-wider animate-in fade-in zoom-in duration-300 pointer-events-none">
                    <span>Completed</span>
                    <CheckCircle2 size={12} />
                </div>
            )}
        </motion.div>
    );
};
