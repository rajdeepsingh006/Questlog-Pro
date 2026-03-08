import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { INITIAL_GAME_STATE } from '../types';
import type { GameState, Task, Difficulty, Item, Routine } from '../types';
import { SHOP_ITEMS } from '../data/items';
import { checkRoutineSchedule, initNotifications } from '../utils/NotificationController';

// Local alias casted to any to bypass Supabase v2 generic type inference issues
// (tables resolve to `never` when PostgrestVersion is not recognized by tsserver)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;


export function useGameState(userId: string | undefined) {
    const [gameState, setGameState] = useState<GameState>(() => INITIAL_GAME_STATE);

    // Helper: Check if current time is within range
    const isTimeInRange = (start: string, end: string) => {
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        const [startH, startM] = start.split(':').map(Number);
        const [endH, endM] = end.split(':').map(Number);
        const startTime = startH * 60 + startM;
        const endTime = endH * 60 + endM;

        return currentTime >= startTime && currentTime < endTime;
    };

    // Helper: Get Aggregated Stats from Equipped Items
    const getEquippedStats = (equipped: GameState['userStats']['equipped']) => {
        const stats: Item['statBoost'] = {};
        Object.values(equipped).forEach(itemId => {
            if (!itemId) return;
            const item = SHOP_ITEMS.find(i => i.id === itemId);
            if (item && item.statBoost) {
                Object.entries(item.statBoost).forEach(([key, value]) => {
                    const k = key as keyof Item['statBoost'];
                    stats[k] = (stats[k] || 0) + (value || 0);
                });
            }
        });
        return stats;
    };

    const fetchData = useCallback(async () => {
        if (!userId) return;

        // Fetch Profile
        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        // Fetch Tasks
        const { data: tasks } = await supabase
            .from('tasks')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        // Fetch Routines (Templates)
        const { data: templates } = await supabase
            .from('routine_templates')
            .select('*')
            .eq('user_id', userId)
            .order('start_time', { ascending: true });

        // Fetch Routine Instances (Today only for now, can expand range later)
        const today = new Date().toISOString().split('T')[0];
        const { data: instances } = await supabase
            .from('routine_instances')
            .select('*')
            .eq('user_id', userId)
            .eq('instance_date', today);

        // Fetch Inventory
        const { data: inventory } = await supabase
            .from('inventory')
            .select('*')
            .eq('user_id', userId);

        if (profile) {
            const equipped = {
                weapon: inventory?.find((i: any) => i.is_equipped && i.item_type === 'weapon')?.item_name || null,
                armor: inventory?.find((i: any) => i.is_equipped && i.item_type === 'armor')?.item_name || null,
                headgear: inventory?.find((i: any) => i.is_equipped && i.item_type === 'headgear')?.item_name || null,
                potion: inventory?.find((i: any) => i.is_equipped && i.item_type === 'potion')?.item_name || null,
            };

            // --- Eternal Codex: Map Templates ---
            const routineTemplates = (templates as any[])?.map(t => ({
                id: t.id,
                title: t.title,
                startTime: t.start_time,
                endTime: t.end_time,
                xpReward: t.xp_reward,
                goldReward: t.gold_reward,
                daysActive: t.days_active || []
            })) || [];

            const routineInstances = (instances as any[])?.map(i => ({
                id: i.id,
                templateId: i.template_id,
                instanceDate: i.instance_date,
                title: i.title || null,
                customStartTime: i.custom_start_time,
                customEndTime: i.custom_end_time,
                isSkipped: i.is_skipped || false,
                isCompleted: i.is_completed || false,
                isHiddenToday: i.is_hidden_today || false,
                completedAt: i.completed_at
            })) || [];

            // --- Daily Path: Merge Codex Templates with Today's Instances ---
            // Rule 1: ALL templates are visible on EVERY day (no daysActive filter)
            const mergedRoutines: Routine[] = routineTemplates.map(template => {
                const instance = routineInstances.find(i => i.templateId === template.id);

                if (instance) {
                    return {
                        id: template.id,
                        templateId: template.id,
                        instanceId: instance.id,
                        title: template.title,
                        startTime: instance.customStartTime || template.startTime,
                        endTime: instance.customEndTime || template.endTime,
                        xpReward: template.xpReward,
                        goldReward: template.goldReward,
                        daysActive: template.daysActive,
                        isCompleted: instance.isCompleted,
                        isSkipped: instance.isSkipped,
                        isModified: !!(instance.customStartTime || instance.customEndTime),
                        isOneOff: false,
                        isHiddenToday: instance.isHiddenToday,
                        isCurrentlyActive: instance.isHiddenToday ? false : isTimeInRange(instance.customStartTime || template.startTime, instance.customEndTime || template.endTime),
                        lastCompletedAt: instance.completedAt
                    };
                } else {
                    return {
                        id: template.id,
                        templateId: template.id,
                        instanceId: undefined,
                        title: template.title,
                        startTime: template.startTime,
                        endTime: template.endTime,
                        xpReward: template.xpReward,
                        goldReward: template.goldReward,
                        daysActive: template.daysActive,
                        isCompleted: false,
                        isSkipped: false,
                        isModified: false,
                        isOneOff: false,
                        isHiddenToday: false,
                        isCurrentlyActive: isTimeInRange(template.startTime, template.endTime)
                    };
                }
            }).filter(Boolean) as Routine[];

            // Rule 3: Add one-off quests (instances with no template_id) to Daily Path
            const oneOffRoutines: Routine[] = routineInstances
                .filter(i => !i.templateId)
                .map(i => ({
                    id: i.id,
                    instanceId: i.id,
                    title: i.title || 'One-Off Quest',
                    startTime: i.customStartTime || '00:00:00',
                    endTime: i.customEndTime || '01:00:00',
                    xpReward: 5,
                    goldReward: 2,
                    daysActive: [],
                    isCompleted: i.isCompleted,
                    isSkipped: i.isSkipped,
                    isModified: false,
                    isOneOff: true,
                    isHiddenToday: i.isHiddenToday,
                    isCurrentlyActive: i.isHiddenToday ? false : isTimeInRange(i.customStartTime || '00:00:00', i.customEndTime || '01:00:00'),
                    lastCompletedAt: i.completedAt
                }));

            const allDailyRoutines = [...mergedRoutines, ...oneOffRoutines]
                .sort((a, b) => a.startTime.localeCompare(b.startTime));

            setGameState(prev => ({
                ...prev,
                userStats: {
                    name: profile.username || 'Hero',
                    level: profile.level || 1,
                    currentXP: profile.current_xp || 0,
                    nextLevelXP: profile.next_level_xp || 100,
                    hp: profile.hp || 100,
                    maxHp: profile.max_hp || 100,
                    gold: profile.gold || 0,
                    class: (profile as any).class || 'Novice Drifter',
                    joinDate: new Date((profile as any).created_at).getTime(),
                    inventory: inventory?.map((i: any) => i.item_name) || [],
                    equipped,
                    onboardingComplete: (profile as any).onboarding_complete || false
                },
                tasks: (tasks as any[])?.map(t => ({
                    id: t.id,
                    title: t.title,
                    difficulty: t.difficulty as Difficulty,
                    isUrgent: t.is_urgent,
                    completed: t.is_completed,
                    createdAt: new Date(t.created_at).getTime(),
                    dueDate: t.due_date ? new Date(t.due_date).getTime() : undefined,
                    monsterType: t.monster_type as Task['monsterType']
                })) || [],
                routines: allDailyRoutines,
                routineTemplates,
                routineInstances
            }));
        }
    }, [userId]);

    // Fetch initial data
    useEffect(() => {
        fetchData();
        initNotifications();

        // Realtime disabled — all mutations call fetchData() directly,
        // so no need for WebSocket subscriptions that may fail in some envs.

        // Minute Tick for Routines - OPTIMIZED
        const interval = setInterval(() => {
            setGameState(prev => {
                let hasChanges = false;
                const newRoutines = prev.routines.map(r => {
                    const isActive = isTimeInRange(r.startTime, r.endTime);
                    if (isActive !== r.isCurrentlyActive) {
                        hasChanges = true;
                        return { ...r, isCurrentlyActive: isActive };
                    }
                    return r;
                });

                // Check Notifications
                checkRoutineSchedule(prev.routines);

                return hasChanges ? { ...prev, routines: newRoutines } : prev;
            });
        }, 60000); // Check every minute

        return () => {
            clearInterval(interval);
        };
    }, [userId, fetchData]);

    const addTask = async (title: string, difficulty: Difficulty, isUrgent: boolean, dueDate?: number) => {
        if (!userId) return;

        let monsterType: Task['monsterType'] = 'slime';
        if (difficulty === 'medium') monsterType = 'skeleton';
        if (difficulty === 'hard') monsterType = 'dragon';

        // PASSIVE: Monocle (Timer Extension)
        const stats = getEquippedStats(gameState.userStats.equipped);
        let finalDueDate = dueDate;
        if (finalDueDate && stats.timerExtension) {
            finalDueDate += stats.timerExtension * 60 * 60 * 1000; // Add hours
        }

        // Optimistic Update
        const newTask: Task = {
            id: 'temp-' + Date.now(),
            title,
            difficulty,
            isUrgent,
            completed: false,
            monsterType,
            createdAt: Date.now(),
            dueDate: finalDueDate
        };

        setGameState(prev => ({ ...prev, tasks: [newTask, ...prev.tasks] }));

        await db.from('tasks').insert({
            user_id: userId,
            title,
            difficulty,
            is_urgent: isUrgent,
            monster_type: monsterType,
            due_date: finalDueDate ? new Date(finalDueDate).toISOString() : null
        });
    };

    const addRoutine = async (title: string, startTime: string, endTime: string, days: string[]) => {
        if (!userId) return;

        // DB Insert
        const { data, error } = await db.from('routine_templates').insert({
            user_id: userId,
            title,
            start_time: startTime,
            end_time: endTime,
            xp_reward: 5,
            gold_reward: 2,
            days_active: days
        }).select().single();

        if (data) {
            fetchData(); // Simplest to refetch logic due to complex merge
        }
    };

    const updateRoutine = async (id: string, updates: { title?: string, startTime?: string, endTime?: string, days?: string[] }) => {
        if (!userId) return;

        // Updates MASTER TEMPLATE (for now, simplistic)
        // If we want "Update just for today", we'd need another function or param.
        // Assuming this is "Edit Master"
        const payload: any = {};
        if (updates.title) payload.title = updates.title;
        if (updates.startTime) payload.start_time = updates.startTime;
        if (updates.endTime) payload.end_time = updates.endTime;
        if (updates.days) payload.days_active = updates.days;

        await db.from('routine_templates').update(payload).eq('id', id);
        fetchData();
    };

    const overrideRoutine = async (id: string, updates: { startTime?: string, endTime?: string }) => {
        if (!userId) return;

        const today = new Date().toISOString().split('T')[0];
        const payload: any = {
            user_id: userId,
            template_id: id,
            instance_date: today
        };
        if (updates.startTime) payload.custom_start_time = updates.startTime;
        if (updates.endTime) payload.custom_end_time = updates.endTime;

        // Upsert Instance
        await db.from('routine_instances').upsert(payload, { onConflict: 'template_id, instance_date' });
        fetchData();
    };

    const deleteRoutine = async (id: string) => {
        if (!userId) return;
        // Delete Master Template (removes from all days permanently)
        await db.from('routine_templates').delete().eq('id', id);
        fetchData();
    };

    const hideRoutineForDate = async (templateId: string, date: string) => {
        if (!userId) return;
        await db.from('routine_instances').upsert({
            user_id: userId,
            template_id: templateId,
            instance_date: date,
            is_hidden_today: true
        } as any, { onConflict: 'template_id, instance_date' });
        fetchData();
    };

    const unhideRoutineForDate = async (templateId: string, date: string) => {
        if (!userId) return;
        // Set is_hidden_today back to false so the ritual becomes active again
        await db.from('routine_instances').upsert({
            user_id: userId,
            template_id: templateId,
            instance_date: date,
            is_hidden_today: false
        } as any, { onConflict: 'template_id, instance_date' });
        fetchData();
    };

    const addOneOffRoutine = async (title: string, startTime: string, endTime: string, date: string) => {
        if (!userId) return;
        // Inserts a routine_instance with no template_id — appears only on the specified date
        await db.from('routine_instances').insert({
            user_id: userId,
            template_id: null,
            title: title,
            instance_date: date,
            custom_start_time: startTime,
            custom_end_time: endTime,
        } as any);
        fetchData();
    };

    const completeRoutine = async (id: string) => {
        if (!userId) return;

        // Find the routine in our Merged View to get rewards
        const routine = gameState.routines.find(r => r.id === id);
        if (!routine) return;
        if (routine.isCompleted) return; // Prevention

        const stats = getEquippedStats(gameState.userStats.equipped);

        let xpGain = routine.xpReward + (stats.xpMultiplier ? Math.floor(routine.xpReward * stats.xpMultiplier) : 0);
        if (stats.xpMultiplier && stats.xpMultiplier < 1) {
            xpGain = Math.floor(routine.xpReward * (1 + stats.xpMultiplier));
        }

        let goldGain = routine.goldReward + (stats.routineGold || 0);

        // Update User Level/Gold
        let newXP = gameState.userStats.currentXP + xpGain;
        let newLevel = gameState.userStats.level;
        let newNextLevelXP = gameState.userStats.nextLevelXP;
        let newGold = gameState.userStats.gold + goldGain;

        let effectiveNextLevelXP = newNextLevelXP;
        if (stats.levelReqReduction) {
            effectiveNextLevelXP = Math.floor(newNextLevelXP * (1 - stats.levelReqReduction));
        }

        while (newXP >= effectiveNextLevelXP) {
            newLevel += 1;
            newXP = newXP - effectiveNextLevelXP;
            newNextLevelXP = Math.floor(gameState.userStats.nextLevelXP * 1.2);
            effectiveNextLevelXP = Math.floor(newNextLevelXP * (1 - (stats.levelReqReduction || 0)));
        }

        // DB Update: CREATE/UPDATE INSTANCE
        const today = new Date().toISOString().split('T')[0];
        const now = new Date().toISOString();

        // 1. Update State (Optimistic)
        const updatedRoutines = gameState.routines.map(r => r.id === id ? { ...r, isCompleted: true, lastCompletedAt: now } : r);
        setGameState(prev => ({
            ...prev,
            userStats: { ...prev.userStats, level: newLevel, currentXP: newXP, nextLevelXP: newNextLevelXP, gold: newGold },
            routines: updatedRoutines
        }));

        // 2. DB Ops
        await db.from('profiles').update({
            level: newLevel,
            current_xp: newXP,
            next_level_xp: newNextLevelXP,
            gold: newGold
        }).eq('id', userId);

        // Upsert Instance
        await db.from('routine_instances').upsert({
            user_id: userId,
            template_id: id,
            instance_date: today,
            is_completed: true,
            completed_at: now
        }, { onConflict: 'template_id, instance_date' });
    };


    const completeTask = async (taskId: string) => {
        if (!userId) return;

        const { data: taskData } = await db.from('tasks').select('is_completed').eq('id', taskId).single();
        if (taskData?.is_completed) return;

        const task = gameState.tasks.find(t => t.id === taskId);
        if (!task) return;

        const { xp, gold } = gameState.questConfiguration.difficultyMultipliers[task.difficulty];

        // --- PASSIVE LOGIC ---
        const stats = getEquippedStats(gameState.userStats.equipped);

        // XP Multiplier (Rusty Pen)
        let finalXP = xp;
        if (stats.xpMultiplier) {
            finalXP = Math.floor(xp * (1 + stats.xpMultiplier));
        }

        // Streak Bonus (Cloak)
        let finalGold = gold;
        const monstersVanquished = gameState.tasks.filter(t => t.completed).length;
        const daysInRealm = Math.max(1, Math.floor((Date.now() - (gameState.userStats.joinDate || Date.now())) / (1000 * 60 * 60 * 24)));
        const streak = Math.min(daysInRealm, Math.floor(monstersVanquished / 2));

        if (stats.streakBonus && streak > 5) {
            finalGold = Math.floor(gold * stats.streakBonus);
        }

        // Critical Cash (Dagger)
        if (stats.critChance && task.difficulty === 'hard') {
            if (Math.random() < stats.critChance) {
                finalGold *= 3; // Triple gold
                // Could add Toast notification here? Notification controller is separate.
            }
        }

        // ---------------------

        let newXP = gameState.userStats.currentXP + finalXP;
        let newLevel = gameState.userStats.level;
        let newNextLevelXP = gameState.userStats.nextLevelXP;
        let newGold = gameState.userStats.gold + finalGold;

        // PASSIVE: Crown (Level Req Reduction)
        let effectiveNextLevelXP = newNextLevelXP;
        if (stats.levelReqReduction) {
            effectiveNextLevelXP = Math.floor(newNextLevelXP * (1 - stats.levelReqReduction));
        }

        while (newXP >= effectiveNextLevelXP) {
            newLevel += 1;
            newXP = newXP - effectiveNextLevelXP;
            newNextLevelXP = Math.floor(gameState.userStats.nextLevelXP * 1.2);
            effectiveNextLevelXP = Math.floor(newNextLevelXP * (1 - (stats.levelReqReduction || 0)));
        }

        setGameState(prev => ({
            ...prev,
            tasks: prev.tasks.map(t => t.id === taskId ? { ...t, completed: true } : t),
            userStats: {
                ...prev.userStats,
                level: newLevel,
                currentXP: newXP,
                nextLevelXP: newNextLevelXP,
                gold: newGold
            }
        }));

        await db.from('tasks').update({ is_completed: true }).eq('id', taskId);
        await db.from('profiles').update({
            level: newLevel,
            current_xp: newXP,
            next_level_xp: newNextLevelXP,
            gold: newGold
        }).eq('id', userId);
    };

    const deleteTask = async (taskId: string) => {
        if (!userId) return;
        setGameState(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== taskId) }));
        await db.from('tasks').delete().eq('id', taskId);
    };

    const damagePlayer = async (amount: number) => {
        if (!userId) return;

        // PASSIVE: Aegis (Damage Reduction)
        const stats = getEquippedStats(gameState.userStats.equipped);
        let finalDamage = amount;
        if (stats.damageReduction) {
            finalDamage = Math.floor(amount * (1 - stats.damageReduction));
        }

        let newHp = gameState.userStats.hp - finalDamage;

        // PASSIVE: Phoenix Down (Auto Consume)
        if (newHp <= 0 && stats.hp && stats.hp >= 50 && (gameState.userStats.equipped.potion?.includes('phoenix') || gameState.userStats.inventory.find(i => i.includes('phoenix')))) {
            // Check if specifically Phoenix Down is equipped or in inventory? 
            // User said "Potion of Phoenix Down... Automatically consumed". 
            // My getEquippedStats aggregates stats. 
            // I need to check specific item ID for consumption.
            // phoenixItem removed as unused
            // Check if user has it explicitly in inventory or equipped (if we enforce equip later)

            const hasPhoenix = gameState.userStats.inventory.includes('phoenix_down');
            if (hasPhoenix) {
                newHp = 50;
                // Remove item
                const newInventory = gameState.userStats.inventory.filter(id => id !== 'phoenix_down');
                const newEquipped = { ...gameState.userStats.equipped };
                if (newEquipped.potion === 'phoenix_down') newEquipped.potion = null; // Unequip if equipped

                setGameState(prev => ({
                    ...prev,
                    userStats: { ...prev.userStats, hp: 50, inventory: newInventory, equipped: newEquipped }
                }));

                // DB Updates
                await db.from('inventory').delete().eq('user_id', userId).eq('item_name', 'phoenix_down');
                await db.from('profiles').update({ hp: 50 }).eq('id', userId);
                return; // Prevent death
            }
        }

        newHp = Math.max(0, newHp);

        setGameState(prev => ({ ...prev, userStats: { ...prev.userStats, hp: newHp } }));
        await db.from('profiles').update({ hp: newHp }).eq('id', userId);
    };

    const revivePlayer = async () => {
        if (!userId) return;
        if (gameState.userStats.gold >= 50) {
            setGameState(prev => ({
                ...prev,
                userStats: { ...prev.userStats, hp: prev.userStats.maxHp, gold: prev.userStats.gold - 50 }
            }));
            await db.from('profiles').update({
                hp: gameState.userStats.maxHp,
                gold: gameState.userStats.gold - 50
            }).eq('id', userId);
        }
    };

    const buyItem = async (item: any) => {
        if (!userId) return false;
        if (gameState.userStats.gold < item.cost) return false;

        const newGold = gameState.userStats.gold - item.cost;
        setGameState(prev => ({
            ...prev,
            userStats: {
                ...prev.userStats,
                gold: newGold,
                inventory: [...prev.userStats.inventory, item.id]
            }
        }));

        const { error: goldError } = await db.from('profiles').update({ gold: newGold }).eq('id', userId);
        if (goldError) return false;

        await db.from('inventory').insert({
            user_id: userId,
            item_name: item.id,
            item_type: item.type,
            power_bonus: item.statBoost && Object.values(item.statBoost)[0] as number,
            is_equipped: false
        });

        return true;
    };

    const equipItem = async (item: any) => {
        if (!userId) return;

        setGameState(prev => ({
            ...prev,
            userStats: {
                ...prev.userStats,
                equipped: {
                    ...prev.userStats.equipped,
                    [item.type]: item.id
                }
            }
        }));

        await db.from('inventory')
            .update({ is_equipped: false })
            .eq('user_id', userId)
            .eq('item_type', item.type);

        await db.from('inventory')
            .update({ is_equipped: true })
            .eq('user_id', userId)
            .eq('item_name', item.id);
    };

    return {
        gameState,
        addTask,
        completeTask,
        deleteTask,
        damagePlayer,
        revivePlayer,
        addRoutine,
        updateRoutine,
        overrideRoutine,
        deleteRoutine,
        hideRoutineForDate,
        unhideRoutineForDate,
        addOneOffRoutine,
        completeRoutine,
        refreshGameState: fetchData,
        buyItem,
        equipItem
    };
}
