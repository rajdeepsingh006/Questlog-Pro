import type { Item } from '../types';

export const SHOP_ITEMS: Item[] = [
    {
        id: "rusty_pen",
        name: "Rusty Pen of Productivity",
        description: "Increases all XP gained by 5%. Great for early leveling.",
        cost: 0,
        type: "weapon",
        rarity: "common",
        statBoost: { strength: 5, xpMultiplier: 0.05 },
        spriteUrl: "https://api.dicebear.com/7.x/pixel-art/svg?seed=rusty-pen&backgroundColor=1a1a1a"
    },
    {
        id: "aegis_shield",
        name: "Aegis of the Focused Mind",
        description: "Reduces HP penalty by 20% when a bounty is missed.",
        cost: 0,
        type: "armor", // Using armor slot for shield logic if 'offhand' doesn't exist, user said "Shield" type but we have weapon/armor/headgear/potion. User plan said "Shield" type. I'll stick to 'armor' as offhand isn't in types yet, or I can add 'secondary'? 'armor' seems safe for now or I update types. User said: 1. Rusty Pen (Weapon), 2. Aegis (Shield). My types has 'weapon' | 'armor' | 'headgear' | 'potion'. I'll map Shield to 'armor' or 'weapon'? 'armor' makes sense for defense.
        rarity: "rare",
        statBoost: { defense: 20, damageReduction: 0.20 },
        spriteUrl: "https://api.dicebear.com/7.x/pixel-art/svg?seed=aegis&backgroundColor=1a1a1a"
    },
    {
        id: "oracle_monocle",
        name: "Monocle of the Oracle",
        description: "Automatically adds 2 hours to the deadline of any new bounty.",
        cost: 0,
        type: "headgear",
        rarity: "uncommon",
        statBoost: { intelligence: 10, timerExtension: 2 },
        spriteUrl: "https://api.dicebear.com/7.x/pixel-art/svg?seed=monocle&backgroundColor=1a1a1a"
    },
    {
        id: "boots_grind",
        name: "Boots of the Daily Grind",
        description: "+5 Gold bonus every time a Daily Ritual is completed.",
        cost: 0,
        type: "armor", // Boots? 'armor' is best fit.
        rarity: "uncommon",
        statBoost: { defense: 5, routineGold: 5 },
        spriteUrl: "https://api.dicebear.com/7.x/pixel-art/svg?seed=boots&backgroundColor=1a1a1a"
    },
    {
        id: "cloak_deep_work",
        name: "Cloak of Deep Work",
        description: "If 'Battle Hardened' streak > 5 days, all Gold rewards are doubled.",
        cost: 0,
        type: "armor",
        rarity: "legendary",
        statBoost: { defense: 15, streakBonus: 2 },
        spriteUrl: "https://api.dicebear.com/7.x/pixel-art/svg?seed=cloak&backgroundColor=1a1a1a"
    },
    {
        id: "deadline_dagger",
        name: "The Deadline Dagger",
        description: "10% chance to triple the Gold reward on a 'Hard' difficulty task.",
        cost: 0,
        type: "weapon",
        rarity: "rare",
        statBoost: { strength: 25, critChance: 0.10 },
        spriteUrl: "https://api.dicebear.com/7.x/pixel-art/svg?seed=dagger&backgroundColor=1a1a1a"
    },
    {
        id: "phoenix_down",
        name: "Potion of Phoenix Down",
        description: "Automatically consumed if HP hits 0 to restore 50% HP.",
        cost: 0,
        type: "potion",
        rarity: "legendary",
        statBoost: { hp: 50 },
        autoConsume: true,
        spriteUrl: "https://api.dicebear.com/7.x/pixel-art/svg?seed=phoenix&backgroundColor=1a1a1a"
    },
    {
        id: "crown_flow",
        name: "Crown of the Flow State",
        description: "Reduces XP needed to reach next level by 10%.",
        cost: 0,
        type: "headgear",
        rarity: "legendary",
        statBoost: { intelligence: 30, levelReqReduction: 0.10 },
        spriteUrl: "https://api.dicebear.com/7.x/pixel-art/svg?seed=crown&backgroundColor=1a1a1a"
    }
];
