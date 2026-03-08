
export type Difficulty = 'easy' | 'medium' | 'hard';
export type QuoteType = Difficulty | 'fail' | 'levelUp';

const sassQuotes = {
    easy: [
        "A slime? My grandmother could have vanquished that with a spoon. +10 XP.",
        "Wow, you moved a cursor. Truly, the bards will write... a very short footnote about this.",
        "Is that it? I've seen NPCs with more ambition. Here’s your copper coin.",
        "You successfully avoided doing absolutely nothing. Gold star for you.",
        "The realm is marginally safer now that you’ve washed a single dish. Groundbreaking.",
        "I’d give you a trophy, but I don't want to encourage you to stay at this level.",
        "Small task, small reward. Don't spend all that gold in one shop.",
        "A slime? My cat could have done that.",
        "Truly a legend in the making... not."
    ],
    medium: [
        "Not bad, mortal. I might actually remember your name for the next ten minutes.",
        "A Skeleton defeated! You’re starting to look less like a peasant and more like a hero.",
        "Critical Hit! That task didn't stand a chance against your (surprising) competence.",
        "You’re actually being productive. Is the world ending, or are you just motivated?",
        "Item acquired: 'Basic Competence.' It looks good on you.",
        "Your XP bar is glowing. Or maybe you just need to turn down your screen brightness.",
        "Look at you go. If you keep this up, people might actually start asking you for favors.",
        "You're actually starting to look like a hero."
    ],
    hard: [
        "THE DRAGON IS DEAD! The bards are already arguing over who gets to write the theme song.",
        "Absolute unit. You just saved the realm from the chaos of your own procrastination.",
        "That task had a family! Just kidding, it was a monster. And you pulverized it.",
        "Legendary feat accomplished. Now go drink some water before you collapse, Hero.",
        "If productivity was a sport, you’d have a gold medal and a very expensive sponsorship.",
        "The NPCs are whispering about your greatness. Also, they want to know if you're single.",
        "You just reached 'Main Character' energy. Don't let it go to your head.",
        "DRAGON SLAYED!",
        "The bards will sing of this productivity!"
    ],
    fail: [
        "Ouch. The monster bit you. Your HP is looking as thin as your excuses.",
        "You let a slime kill you? That’s going on your permanent record.",
        "The Kingdom is disappointed. Not mad, just... okay, maybe a little mad.",
        "Ouch. That's gotta hurt.",
        "The monsters are winning. Do better."
    ],
    levelUp: [
        "Level Up! You're officially less of a peasant now.",
        "Ding! New skills unlocked (probably).",
        "You feel taller. Or maybe that's just better posture."
    ]
};

export const getSassyQuote = (type: QuoteType): string => {
    const quotes = sassQuotes[type];
    const randomIndex = Math.floor(Math.random() * quotes.length);
    return quotes[randomIndex];
};

export const getRandomMotivationalQuote = (): string => {
    const quotes = [
        "Even a Dragon starts as an egg. Tackle the small tasks first.",
        "Your armor is looking a bit dusty. Slay a quest to shine it up!",
        "The dungeon is 40% cleared today.", // This one is dynamic in the prompt but static here for now as a fallback
        "3 Slimes defeated. 1 Dragon sighted."
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
}
