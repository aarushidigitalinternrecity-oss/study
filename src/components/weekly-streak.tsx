
import type { StudyPlan } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame } from "lucide-react";
import { useMemo } from 'react';

export function WeeklyStreak({ plan }: { plan: StudyPlan }) {
    const streak = useMemo(() => {
        if (!plan || !plan.dailyTimetable) return 0;
        
        let currentStreak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 0; i < 7; i++) {
            const dateToCheck = new Date();
            dateToCheck.setDate(today.getDate() - i);
            const dayIndex = (dateToCheck.getDay() + 6) % 7;
            
            const daySchedule = plan.dailyTimetable[dayIndex];
            
            if (daySchedule && daySchedule.day.toLowerCase() === dateToCheck.toLocaleString('en-US', { weekday: 'long' }).toLowerCase()) {
                const studySlots = daySchedule.schedule.filter(s => s.subject !== "Break");
                if (studySlots.length === 0) {
                     if(i > 0) continue; // Don't break streak for past rest days
                     else break; // if today is a rest day, streak is 0
                }

                const completedCount = studySlots.filter((_, slotIndex) => {
                     const originalIndex = daySchedule.schedule.findIndex(s => s === studySlots[slotIndex]);
                    return plan.completion[`${dayIndex}-${originalIndex}`];
                }).length;
                
                const completionPercentage = (completedCount / studySlots.length) * 100;

                if (completionPercentage >= 70) {
                    currentStreak++;
                } else {
                    // Streak is broken
                    break;
                }
            } else {
                // If a day is missing from the schedule, the streak is broken.
                break;
            }
        }
        return currentStreak;
    }, [plan]);

    return (
        <Card className="shadow-md border-none mb-6">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium">Weekly Streak</CardTitle>
                <Flame className={`w-5 h-5 ${streak > 0 ? 'text-amber-500' : 'text-muted-foreground'}`} />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{streak} Days</div>
                <p className="text-xs text-muted-foreground">
                    {streak > 0 ? "You're on a roll! Keep it up." : "Complete a day with 70%+ to start a streak."}
                </p>
            </CardContent>
        </Card>
    );
}

    