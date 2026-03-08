import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Plus, Trash2, Edit2, X, Scroll, Sparkles, BookOpen, EyeOff, Eye } from 'lucide-react';
import type { Routine, RoutineTemplate } from '../types';
import clsx from 'clsx';

interface RitualsProps {
    routines: Routine[];
    routineTemplates: RoutineTemplate[];
    addRoutine: (title: string, start: string, end: string, days: string[]) => void;
    updateRoutine: (id: string, updates: { title?: string, startTime?: string, endTime?: string, days?: string[] }) => void;
    overrideRoutine: (id: string, updates: { startTime?: string, endTime?: string }) => void;
    deleteRoutine: (id: string) => void;
    hideRoutineForDate: (templateId: string, date: string) => void;
    unhideRoutineForDate: (templateId: string, date: string) => void;
    addOneOffRoutine: (title: string, startTime: string, endTime: string, date: string) => void;
    completeRoutine: (id: string) => void;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// ─── Edit Scope Modal ─────────────────────────────────────────────────────────
interface EditScopeModalProps {
    routine: Routine;
    onAllDays: () => void;
    onJustToday: () => void;
    onCancel: () => void;
}

const EditScopeModal: React.FC<EditScopeModalProps> = ({ routine, onAllDays, onJustToday, onCancel }) => (
    <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onCancel}
    >
        <motion.div
            className="glass-panel border border-yellow-500/40 rounded-xl p-6 max-w-sm w-full shadow-[0_0_30px_rgba(234,179,8,0.2)]"
            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
            onClick={e => e.stopPropagation()}
        >
            <div className="flex items-center gap-2 mb-1">
                <Scroll size={16} className="text-yellow-400" />
                <span className="text-xs font-pixel text-yellow-300 uppercase tracking-wider">Edit In Codex</span>
            </div>
            <h3 className="font-display text-white mb-1">"{routine.title}"</h3>
            <p className="text-xs text-gray-400 font-mono mb-5">Do you want to change this quest for all time, or just reshape today?</p>

            <div className="space-y-3">
                <button
                    onClick={onAllDays}
                    className="w-full py-3 px-4 rounded-lg bg-yellow-500/10 border border-yellow-500/40 hover:bg-yellow-500/20 text-yellow-300 text-xs font-pixel uppercase tracking-wider transition-all hover:shadow-[0_0_15px_rgba(234,179,8,0.3)] flex items-center gap-3"
                >
                    <BookOpen size={16} />
                    ALL DAYS — Rewrite the Codex
                </button>
                <button
                    onClick={onJustToday}
                    className="w-full py-3 px-4 rounded-lg bg-blue-500/10 border border-blue-500/40 hover:bg-blue-500/20 text-blue-300 text-xs font-pixel uppercase tracking-wider transition-all flex items-center gap-3"
                >
                    <Sparkles size={16} />
                    JUST TODAY — Alter This Path
                </button>
                <button onClick={onCancel} className="w-full py-2 text-gray-500 text-xs hover:text-gray-300 transition-colors">Cancel</button>
            </div>
        </motion.div>
    </motion.div>
);

// ─── Add/Edit Form ─────────────────────────────────────────────────────────────
interface FormPanelProps {
    title: string; setTitle: (v: string) => void;
    start: string; setStart: (v: string) => void;
    end: string; setEnd: (v: string) => void;
    selectedDays: string[]; toggleDay: (d: string) => void;
    isEditing: boolean;
    onSubmit: (e: React.FormEvent) => void;
    onCancel: () => void;
    formMode: 'codex' | 'oneoff';
}

const FormPanel: React.FC<FormPanelProps> = ({
    title, setTitle, start, setStart, end, setEnd,
    selectedDays, toggleDay, isEditing, onSubmit, onCancel, formMode
}) => (
    <motion.form
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
        onSubmit={onSubmit}
        className={clsx(
            "glass-panel p-4 rounded-xl space-y-3 shrink-0 overflow-y-auto max-h-[45vh] border",
            formMode === 'codex' ? "border-yellow-500/40" : "border-cyan-500/40"
        )}
    >
        <div className="flex justify-between items-center">
            <span className={clsx("text-xs font-pixel uppercase tracking-wider", formMode === 'codex' ? "text-yellow-300" : "text-cyan-300")}>
                {isEditing ? (formMode === 'codex' ? '✏️ Edit All Days' : '✏️ Edit Today') : (formMode === 'codex' ? '📜 Record Ritual' : '⚡ Add To Today')}
            </span>
            <button type="button" onClick={onCancel} className="text-gray-500 hover:text-white p-1"><X size={14} /></button>
        </div>

        <input
            type="text" value={title} onChange={e => setTitle(e.target.value)}
            placeholder={formMode === 'codex' ? "Ritual Name (e.g. Morning Study)" : "One-off Quest Name"}
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm focus:border-yellow-500/60 outline-none"
            autoFocus
        />

        <div className="flex gap-2 text-sm">
            <div className="flex-1">
                <label className="text-[10px] text-gray-500 block mb-1">Start</label>
                <input type="time" value={start} onChange={e => setStart(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-2" />
            </div>
            <div className="flex-1">
                <label className="text-[10px] text-gray-500 block mb-1">End</label>
                <input type="time" value={end} onChange={e => setEnd(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-2 py-2" />
            </div>
        </div>

        {formMode === 'codex' && (
            <div>
                <label className="text-[10px] text-gray-500 block mb-1">Reference Days (display only)</label>
                <div className="flex justify-between gap-1">
                    {DAYS.map(day => (
                        <button key={day} type="button" onClick={() => toggleDay(day)}
                            className={clsx(
                                "flex-1 py-1 px-1 rounded text-[10px] font-mono transition-colors border",
                                selectedDays.includes(day)
                                    ? "bg-yellow-600/40 text-yellow-300 border-yellow-500/50"
                                    : "bg-white/10 text-gray-400 border-white/10 hover:bg-white/20"
                            )}>
                            {day.slice(0, 1)}
                        </button>
                    ))}
                </div>
            </div>
        )}

        <button type="submit"
            className={clsx(
                "w-full mt-2 py-3 text-white rounded-lg text-xs uppercase font-pixel tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all",
                formMode === 'codex'
                    ? "bg-gradient-to-r from-yellow-700 to-amber-600 hover:from-yellow-600 hover:to-amber-500"
                    : "bg-gradient-to-r from-cyan-700 to-blue-600 hover:from-cyan-600 hover:to-blue-500"
            )}>
            {isEditing ? <Edit2 size={14} /> : <Plus size={14} />}
            {isEditing ? 'Save Changes' : (formMode === 'codex' ? 'Inscribe Ritual' : 'Add to Path')}
        </button>
    </motion.form>
);

// ─── Main Component ────────────────────────────────────────────────────────────
export const Rituals: React.FC<RitualsProps> = ({
    routines, routineTemplates,
    addRoutine, updateRoutine, overrideRoutine, deleteRoutine,
    hideRoutineForDate, unhideRoutineForDate, addOneOffRoutine, completeRoutine
}) => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Form state
    const [showForm, setShowForm] = useState(false);
    const [formMode, setFormMode] = useState<'codex' | 'oneoff'>('codex');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editScopeTarget, setEditScopeTarget] = useState<Routine | null>(null);
    const [pendingEditMode, setPendingEditMode] = useState<'alldays' | 'today' | null>(null);

    const [formTitle, setFormTitle] = useState('');
    const [formStart, setFormStart] = useState('09:00');
    const [formEnd, setFormEnd] = useState('10:00');
    const [formDays, setFormDays] = useState<string[]>(DAYS);
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

    useEffect(() => {
        const t = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(t);
    }, []);

    const upcomingDays = Array.from({ length: 5 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() + i); return d;
    });

    const selectedDateStr = selectedDate.toISOString().split('T')[0];
    const isToday = selectedDate.toDateString() === new Date().toDateString();

    const resetForm = () => {
        setShowForm(false); setEditingId(null); setFormTitle(''); setFormStart('09:00'); setFormEnd('10:00'); setFormDays(DAYS);
    };

    const openCodexForm = () => { setFormMode('codex'); setEditingId(null); setFormTitle(''); setFormStart('09:00'); setFormEnd('10:00'); setFormDays(DAYS); setShowForm(true); };
    const openOneOffForm = () => { setFormMode('oneoff'); setEditingId(null); setFormTitle(''); setFormStart('09:00'); setFormEnd('10:00'); setShowForm(true); };

    const toggleDay = (day: string) =>
        setFormDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formTitle || !formStart || !formEnd) return;

        if (editingId) {
            if (pendingEditMode === 'alldays') {
                updateRoutine(editingId, { title: formTitle, startTime: formStart + ':00', endTime: formEnd + ':00', days: formDays });
            } else {
                overrideRoutine(editingId, { startTime: formStart + ':00', endTime: formEnd + ':00' });
            }
        } else if (formMode === 'codex') {
            addRoutine(formTitle, formStart + ':00', formEnd + ':00', formDays);
        } else {
            addOneOffRoutine(formTitle, formStart + ':00', formEnd + ':00', selectedDateStr);
        }
        setPendingEditMode(null);
        resetForm();
    };

    const handleDailyPathEdit = (routine: Routine) => {
        if (routine.isOneOff) {
            setFormMode('oneoff'); setEditingId(routine.id); setPendingEditMode('today');
            setFormTitle(routine.title); setFormStart(routine.startTime.slice(0, 5)); setFormEnd(routine.endTime.slice(0, 5));
            setShowForm(true);
        } else {
            setEditScopeTarget(routine);
        }
    };

    const handleScopeAllDays = () => {
        if (!editScopeTarget) return;
        setPendingEditMode('alldays');
        setFormMode('codex'); setEditingId(editScopeTarget.id);
        setFormTitle(editScopeTarget.title);
        setFormStart(editScopeTarget.startTime.slice(0, 5));
        setFormEnd(editScopeTarget.endTime.slice(0, 5));
        setFormDays(editScopeTarget.daysActive);
        setEditScopeTarget(null); setShowForm(true);
    };

    const handleScopeJustToday = () => {
        if (!editScopeTarget) return;
        setPendingEditMode('today');
        setFormMode('oneoff'); setEditingId(editScopeTarget.id);
        setFormTitle(editScopeTarget.title);
        setFormStart(editScopeTarget.startTime.slice(0, 5));
        setFormEnd(editScopeTarget.endTime.slice(0, 5));
        setEditScopeTarget(null); setShowForm(true);
    };

    const handleHideForDay = (routine: Routine) => {
        if (routine.templateId) {
            hideRoutineForDate(routine.templateId, selectedDateStr);
        }
        setDeleteConfirmId(null);
    };

    // Convert "HH:MM" or "HH:MM:SS" to total minutes
    const toMins = (t: string) => {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m;
    };
    const nowMins = currentTime.getHours() * 60 + currentTime.getMinutes();

    // ── NOW line component ────────────────────────────────────────────────────
    const NowLine = () => (
        <div className="flex items-center gap-2 pl-8 relative z-10 my-1">
            <div className="absolute left-[22px] w-3 h-3 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.9)] border-2 border-white animate-pulse" />
            <div className="flex-1 h-px bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.7)]" />
            <div className="flex items-center gap-1.5 bg-black/70 border border-green-500/50 rounded px-2 py-0.5 shrink-0">
                <span className="text-[9px] font-pixel text-green-400">NOW</span>
                <span className="text-[9px] font-mono text-green-300">
                    {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-[9px] font-mono text-gray-500">
                    {currentTime.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}
                </span>
            </div>
            <div className="flex-1 h-px bg-green-400/30" />
        </div>
    );

    return (
        <div className="h-full flex flex-col lg:flex-row gap-4 overflow-hidden">

            {/* ─── LEFT: The Eternal Codex ─────────────────────────────────── */}
            <div className="lg:w-72 flex flex-col gap-3 shrink-0">
                {/* Codex Header */}
                <div className="glass-panel p-4 rounded-xl border border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.1)] relative overflow-hidden shrink-0">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-900/10 via-transparent to-transparent pointer-events-none" />
                    <div className="flex justify-between items-start z-10 relative">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <Scroll size={16} className="text-yellow-400" />
                                <h2 className="text-sm font-pixel text-yellow-300 uppercase tracking-wider">Eternal Codex</h2>
                            </div>
                            <p className="text-[10px] text-gray-500 font-mono">Your permanent rituals</p>
                        </div>
                        <button
                            onClick={openCodexForm}
                            className="p-2 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 transition-colors"
                            title="Record New Ritual"
                        >
                            <Plus size={14} />
                        </button>
                    </div>
                </div>

                {/* Form Panel (Codex Mode) */}
                <AnimatePresence>
                    {showForm && formMode === 'codex' && (
                        <FormPanel
                            title={formTitle} setTitle={setFormTitle}
                            start={formStart} setStart={setFormStart}
                            end={formEnd} setEnd={setFormEnd}
                            selectedDays={formDays} toggleDay={toggleDay}
                            isEditing={!!editingId}
                            onSubmit={handleFormSubmit}
                            onCancel={resetForm}
                            formMode="codex"
                        />
                    )}
                </AnimatePresence>

                {/* Codex Template List */}
                <div className="flex-1 glass-panel rounded-xl p-3 overflow-y-auto custom-scrollbar min-h-0 border border-yellow-500/10">
                    {(routineTemplates ?? []).length === 0 ? (
                        <div className="text-center py-8 text-gray-600 font-mono text-xs">
                            <Scroll size={24} className="mx-auto mb-2 opacity-30" />
                            No rituals inscribed yet.
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {routineTemplates.map(template => (
                                <motion.div
                                    key={template.id}
                                    layout
                                    className="p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/15 hover:border-yellow-500/30 group transition-all"
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-xs font-display text-gray-200 truncate">{template.title}</h4>
                                            <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                                                {template.startTime.slice(0, 5)} – {template.endTime.slice(0, 5)}
                                            </div>
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2 shrink-0">
                                            <button
                                                onClick={() => {
                                                    setFormMode('codex'); setEditingId(template.id); setPendingEditMode('alldays');
                                                    setFormTitle(template.title);
                                                    setFormStart(template.startTime.slice(0, 5));
                                                    setFormEnd(template.endTime.slice(0, 5));
                                                    setFormDays(template.daysActive);
                                                    setShowForm(true);
                                                }}
                                                className="p-1 hover:bg-white/10 rounded text-gray-500 hover:text-yellow-400 transition-colors"
                                            >
                                                <Edit2 size={12} />
                                            </button>
                                            {deleteConfirmId === template.id ? (
                                                <div className="flex items-center gap-1">
                                                    <button onClick={() => { deleteRoutine(template.id); setDeleteConfirmId(null); }}
                                                        className="text-[9px] bg-red-500 text-white px-1.5 py-0.5 rounded font-bold">
                                                        DEL
                                                    </button>
                                                    <button onClick={() => setDeleteConfirmId(null)} className="text-gray-500 hover:text-white">
                                                        <X size={10} />
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setDeleteConfirmId(template.id)}
                                                    className="p-1 hover:bg-white/10 rounded text-gray-500 hover:text-red-400 transition-colors"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ─── RIGHT: The Daily Path ─────────────────────────────────────── */}
            <div className="flex-1 flex flex-col gap-3 min-h-0 overflow-hidden">
                {/* Daily Path Header + Clock */}
                <div className="glass-panel p-4 rounded-xl relative overflow-hidden shrink-0 border border-purple-500/20">
                    <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-purple-500/10 to-transparent pointer-events-none" />
                    <div className="flex justify-between items-center z-10 relative">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <Clock size={16} className="text-purple-400" />
                                <h2 className="text-sm font-pixel text-purple-300 uppercase tracking-wider">Daily Path</h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xl font-mono text-white font-bold tracking-widest leading-none">
                                    {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <span className="text-[10px] text-gray-500 font-mono uppercase animate-pulse">Now</span>
                            </div>
                            <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                                {currentTime.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                            </div>
                        </div>
                        {isToday && (
                            <button
                                onClick={openOneOffForm}
                                className="flex items-center gap-1.5 p-2 px-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-colors text-[10px] font-pixel uppercase"
                                title="Add a one-off quest to today"
                            >
                                <Plus size={12} /> Add to Today
                            </button>
                        )}
                    </div>
                </div>

                {/* Date Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar shrink-0">
                    {upcomingDays.map(date => {
                        const isSel = date.toDateString() === selectedDate.toDateString();
                        const isTod = date.toDateString() === new Date().toDateString();
                        return (
                            <button
                                key={date.toDateString()}
                                onClick={() => setSelectedDate(date)}
                                className={clsx(
                                    "flex flex-col items-center min-w-[4.5rem] py-2 px-3 rounded-lg border transition-all relative overflow-hidden shrink-0",
                                    isSel
                                        ? isTod ? "bg-green-500/20 border-green-500/50 text-green-300 shadow-[0_0_10px_rgba(34,197,94,0.3)]" : "bg-purple-600/20 border-purple-500/50 text-purple-300"
                                        : "bg-black/20 border-white/5 text-gray-500 hover:bg-white/5"
                                )}
                            >
                                <span className="text-[10px] font-mono uppercase opacity-70 mb-0.5">
                                    {isTod ? 'Today' : date.toLocaleDateString(undefined, { weekday: 'short' })}
                                </span>
                                <span className={clsx("text-lg font-bold leading-none", isSel && isTod && "text-green-400")}>
                                    {date.getDate()}
                                </span>
                                {isSel && <div className={clsx("absolute bottom-0 left-0 right-0 h-0.5", isTod ? "bg-green-500" : "bg-purple-500")} />}
                            </button>
                        );
                    })}
                </div>

                {/* One-off form (Daily Path mode) */}
                <AnimatePresence>
                    {showForm && formMode === 'oneoff' && (
                        <FormPanel
                            title={formTitle} setTitle={setFormTitle}
                            start={formStart} setStart={setFormStart}
                            end={formEnd} setEnd={setFormEnd}
                            selectedDays={formDays} toggleDay={toggleDay}
                            isEditing={!!editingId}
                            onSubmit={handleFormSubmit}
                            onCancel={resetForm}
                            formMode="oneoff"
                        />
                    )}
                </AnimatePresence>

                {/* Timeline */}
                <div className="flex-1 glass-panel rounded-xl p-4 relative overflow-y-auto custom-scrollbar min-h-0">
                    <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-transparent via-purple-500/20 to-transparent" />

                    {routines.length === 0 ? (
                        <div className="text-center text-gray-600 py-12 font-mono text-xs">
                            <Clock size={28} className="mx-auto mb-3 opacity-30" />
                            Your path for this day is clear.
                            <br />
                            <span className="text-gray-700">Add rituals to the Codex to see them here.</span>
                        </div>
                    ) : (
                        <div className="space-y-3 pb-4">
                            <AnimatePresence>
                                {(() => {
                                    let nowInserted = false;
                                    const items: React.ReactNode[] = [];

                                    routines.forEach((routine) => {
                                        // Insert NOW line before this routine if current time < its start time
                                        if (isToday && !nowInserted && toMins(routine.startTime) > nowMins) {
                                            nowInserted = true;
                                            items.push(<NowLine key="now-line" />);
                                        }

                                        const completedToday = routine.lastCompletedAt && new Date(routine.lastCompletedAt).toDateString() === new Date().toDateString();
                                        const canComplete = routine.isCurrentlyActive && isToday && !completedToday && !routine.isCompleted;

                                        items.push(
                                            <motion.div
                                                key={routine.id}
                                                layout
                                                initial={{ opacity: 0, x: 10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -10 }}
                                                className={clsx(
                                                    "relative pl-12 pr-3 py-3 rounded-lg border transition-all group",
                                                    routine.isHiddenToday
                                                        ? "bg-gray-900/20 border-white/5 opacity-35 hover:opacity-60"
                                                        : routine.isCompleted || completedToday
                                                            ? "bg-green-900/10 border-green-500/20 opacity-60"
                                                            : canComplete
                                                                ? "bg-purple-900/20 border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]"
                                                                : "bg-white/5 border-white/5 hover:bg-white/10"
                                                )}
                                            >
                                                {/* Time Marker */}
                                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-12 text-center">
                                                    <div className="text-[9px] text-gray-500 font-mono leading-tight">
                                                        {routine.startTime.slice(0, 5)}
                                                        <div className="h-6 w-px bg-white/10 mx-auto my-0.5" />
                                                        {routine.endTime.slice(0, 5)}
                                                    </div>
                                                </div>

                                                {/* Timeline Node — blinking green when active */}
                                                {canComplete ? (
                                                    <div className="absolute left-6 -translate-x-1/2 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.9)] border-2 border-white animate-pulse" />
                                                ) : (
                                                    <div className={clsx(
                                                        "absolute left-6 -translate-x-1/2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border-2 bg-black",
                                                        (routine.isCompleted || completedToday) ? "border-green-400" : "border-gray-600"
                                                    )} />
                                                )}

                                                {/* Content */}
                                                <div className="flex justify-between items-start gap-2">
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className={clsx(
                                                            "font-display text-sm truncate",
                                                            canComplete ? "text-purple-200" : "text-gray-300",
                                                            (routine.isCompleted || completedToday) && "line-through opacity-70"
                                                        )}>
                                                            {routine.title}
                                                        </h3>
                                                        {/* Badges */}
                                                        <div className="flex flex-wrap gap-1.5 mt-1 items-center">
                                                            {routine.isHiddenToday ? (
                                                                <span className="text-[9px] text-gray-600 font-pixel flex items-center gap-0.5">🙈 SKIPPED TODAY</span>
                                                            ) : (
                                                                <>
                                                                    <span className="text-[9px] bg-blue-500/10 text-blue-400 px-1 py-0.5 rounded border border-blue-500/20">+{routine.xpReward} XP</span>
                                                                    <span className="text-[9px] bg-yellow-500/10 text-yellow-400 px-1 py-0.5 rounded border border-yellow-500/20">+{routine.goldReward} GP</span>
                                                                    {canComplete && (
                                                                        <span className="text-[9px] text-green-400 font-pixel animate-pulse flex items-center gap-1">
                                                                            LIVE <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                                                                        </span>
                                                                    )}
                                                                    {routine.isModified && (
                                                                        <span className="text-[9px] text-cyan-400 font-pixel flex items-center gap-0.5">✨ Altered Quest</span>
                                                                    )}
                                                                    {routine.isOneOff && (
                                                                        <span className="text-[9px] text-amber-400 font-pixel flex items-center gap-0.5">⚡ One-Off</span>
                                                                    )}
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex gap-1 items-center shrink-0">
                                                        {canComplete && (
                                                            <button
                                                                onClick={() => completeRoutine(routine.templateId || routine.id)}
                                                                className="p-1.5 bg-green-500/20 hover:bg-green-500/40 text-green-400 border border-green-500/30 rounded-lg transition-colors"
                                                                title="Complete"
                                                            >
                                                                <div className="w-3.5 h-3.5 rounded-full border border-green-400 flex items-center justify-center">
                                                                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                                                                </div>
                                                            </button>
                                                        )}
                                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                onClick={() => handleDailyPathEdit(routine)}
                                                                className="p-1.5 text-gray-500 hover:text-white hover:bg-white/10 rounded-lg border border-white/5 bg-black/20 transition-colors"
                                                                title="Edit"
                                                            >
                                                                <Edit2 size={12} />
                                                            </button>
                                                            {routine.isHiddenToday ? (
                                                                <button
                                                                    onClick={() => routine.templateId && unhideRoutineForDate(routine.templateId, selectedDateStr)}
                                                                    className="p-1.5 text-gray-600 hover:text-green-400 hover:bg-white/10 rounded-lg border border-white/5 bg-black/20 transition-colors"
                                                                    title="Restore for today"
                                                                >
                                                                    <Eye size={12} />
                                                                </button>
                                                            ) : deleteConfirmId === routine.id ? (
                                                                <div className="flex items-center gap-1 bg-red-500/10 px-1 rounded-lg border border-red-500/20">
                                                                    <span className="text-[9px] text-gray-400 font-mono">
                                                                        {routine.isOneOff ? 'DELETE?' : 'HIDE TODAY?'}
                                                                    </span>
                                                                    <button
                                                                        onClick={() => routine.isOneOff ? deleteRoutine(routine.id) : handleHideForDay(routine)}
                                                                        className="p-0.5 px-1.5 bg-red-500 text-white rounded text-[9px] font-bold"
                                                                    >YES</button>
                                                                    <button onClick={() => setDeleteConfirmId(null)} className="text-gray-500 hover:text-white">
                                                                        <X size={10} />
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <button
                                                                    onClick={() => setDeleteConfirmId(routine.id)}
                                                                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-white/10 rounded-lg border border-white/5 bg-black/20 transition-colors"
                                                                    title={routine.isOneOff ? "Delete" : "Hide for today"}
                                                                >
                                                                    {routine.isOneOff ? <Trash2 size={12} /> : <EyeOff size={12} />}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    });

                                    // If NOW is after all routines, append at the bottom
                                    if (isToday && !nowInserted) {
                                        items.push(<NowLine key="now-line" />);
                                    }

                                    return items;
                                })()}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>

            {/* ─── Edit Scope Modal ─────────────────────────────────────────── */}
            <AnimatePresence>
                {editScopeTarget && (
                    <EditScopeModal
                        routine={editScopeTarget}
                        onAllDays={handleScopeAllDays}
                        onJustToday={handleScopeJustToday}
                        onCancel={() => setEditScopeTarget(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};
