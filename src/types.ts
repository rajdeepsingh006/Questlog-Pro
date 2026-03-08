export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Task {
    id: string;
    title: string;
    difficulty: Difficulty;
    isUrgent: boolean;
    completed: boolean;
    createdAt: number;
    dueDate?: number; // Timestamp
    monsterType?: 'slime' | 'skeleton' | 'dragon';
}

export interface RoutineTemplate {
    id: string;
    title: string;
    startTime: string; // "HH:MM:SS"
    endTime: string;   // "HH:MM:SS"
    xpReward: number;
    goldReward: number;
    daysActive: string[]; // Kept for optional day-badge display, NOT used for filtering
}

export interface RoutineInstance {
    id: string;
    templateId: string | null;
    instanceDate: string; // "YYYY-MM-DD"
    customStartTime?: string;
    customEndTime?: string;
    isSkipped: boolean;
    isCompleted: boolean;
    isHiddenToday: boolean; // Hides from Daily Path for that date only
    completedAt?: string;
}

export interface Routine {
    // Merged Status for UI
    id: string; // Template ID (or Instance ID for one-offs)
    templateId?: string;
    instanceId?: string; // Instance ID when one exists
    title: string;
    startTime: string; // "HH:MM:SS" (Effective time)
    endTime: string;   // "HH:MM:SS"
    xpReward: number;
    goldReward: number;
    daysActive: string[];

    // Status
    isCompleted: boolean;
    isSkipped: boolean;
    isModified: boolean;   // Has a time override for today?
    isOneOff: boolean;     // One-off quest (no Codex template)
    isHiddenToday: boolean; // Skipped for today (shown dimmed)

    // Computed property for UI state
    isCurrentlyActive?: boolean; // Is it currently happening right now?
    lastCompletedAt?: string; // ISO Timestamp of last completion
}

export interface UserStats {
    name: string;
    level: number;
    currentXP: number;
    nextLevelXP: number;
    hp: number;
    maxHp: number;
    gold: number;
    class: string; // e.g. "Cyber-Mage"
    joinDate: number; // Timestamp
    inventory: string[]; // List of Item IDs owned
    equipped: {
        weapon: string | null;
        armor: string | null;
        headgear: string | null;
        potion: string | null;
    };
    onboardingComplete: boolean;
}

export interface Item {
    id: string;
    name: string;
    description: string;
    cost: number;
    type: 'weapon' | 'armor' | 'headgear' | 'potion';
    rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
    statBoost: {
        strength?: number;
        intelligence?: number;
        hp?: number;
        defense?: number;
        // New Passives
        xpMultiplier?: number;
        damageReduction?: number;
        timerExtension?: number; // Hours
        routineGold?: number;
        streakBonus?: number; // Multiplier
        critChance?: number;
        levelReqReduction?: number;
    };
    autoConsume?: boolean; // For Phoenix Down
    spriteUrl: string;
}

export interface QuestConfiguration {
    difficultyMultipliers: Record<Difficulty, { xp: number; gold: number; damage: number }>;
}

export interface GameState {
    userStats: UserStats;
    questConfiguration: QuestConfiguration;
    tasks: Task[];
    routines: Routine[]; // The VIEW model
    routineTemplates: RoutineTemplate[]; // The DATA model
    routineInstances: RoutineInstance[]; // The DATA model
}

export const INITIAL_GAME_STATE: GameState = {
    userStats: {
        name: 'Hero',
        level: 1,
        currentXP: 0,
        nextLevelXP: 100,
        hp: 100,
        maxHp: 100,
        gold: 50,
        class: 'Novice Drifter',
        joinDate: Date.now(),
        inventory: [],
        equipped: {
            weapon: null,
            armor: null,
            headgear: null,
            potion: null
        },
        onboardingComplete: false
    },
    questConfiguration: {
        difficultyMultipliers: {
            easy: { xp: 10, gold: 5, damage: 2 },
            medium: { xp: 25, gold: 15, damage: 10 },
            hard: { xp: 60, gold: 40, damage: 25 }
        }
    },
    tasks: [],
    routines: [],
    routineTemplates: [],
    routineInstances: []
};
