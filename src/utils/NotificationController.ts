export const initNotifications = () => {
    if (!("Notification" in window)) {
        console.log("This browser does not support desktop notifications.");
        return;
    }

    if (Notification.permission !== "granted" && Notification.permission !== "denied") {
        Notification.requestPermission();
    }
};

export const checkRoutineSchedule = (routines: any[]) => {
    if (Notification.permission !== "granted") return;

    const now = new Date();
    // Format current time to HH:MM:00 to match DB format usually or just check minutes
    // user routines use "HH:MM" or "HH:MM:SS"
    // Let's assume HH:MM for simplicity of comparison or substring
    const currentTime = now.toLocaleTimeString('en-GB', { hour12: false }); // "HH:MM:SS"
    // We want to match minutes exactly. 
    // If the routine time is "08:00:00" and now is "08:00:05", we might miss it if we strictly equal.
    // Best to match HH:MM
    const currentHM = currentTime.substring(0, 5); // "HH:MM"

    routines.forEach(routine => {
        // Check if simple string match works (assuming routine.startTime is "HH:MM" or "HH:MM:00")
        const startHM = routine.startTime.substring(0, 5);
        const endHM = routine.endTime.substring(0, 5);

        // Alert when a task starts
        if (startHM === currentHM && now.getSeconds() < 2) {
            // Only trigger in the first 2 seconds of the minute to avoid spam if interval is frequent
            // Actually, the caller determines frequency. If called every minute, we don't need second check if aligned.
            // But safe to check.
            new Notification(`Ritual Started: ${routine.title}`, {
                body: `Time to begin your ritual. +${routine.xpReward} XP awaiting!`,
                icon: "/vite.svg" // Placeholder
            });
        }

        // Alert when a task finishes
        if (endHM === currentHM && now.getSeconds() < 2) {
            new Notification(`Ritual Complete: ${routine.title}`, {
                body: `The window has closed. Great work keeping the rhythm!`,
                icon: "/vite.svg"
            });
        }
    });
};
