import type { StudyPlan } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame } from "lucide-react";
import { useMemo } from 'react';

export function WeeklyStreak({ plan }: { plan: StudyPlan }) {
  const calculateStreak = () => {
    if (!plan || !plan.dailyTimetable) return 0;
    
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check today first
    const todayDayIndex = (today.getDay() + 6) % 7; // Monday = 0
    const todaySchedule = plan.dailyTimetable[todayDayIndex];
    if(todaySchedule && todaySchedule.schedule.length > 0) {
      const allTodayDone = todaySchedule.schedule
        .filter(slot => slot.subject !== "Break")
        .every((_, slotIndex) => {
          return plan.completion[`${todayDayIndex}-${slotIndex}`];
        });
      if (allTodayDone) {
        currentStreak++;
      }
    }

    // Check previous days
    for (let i = 1; i <= 7; i++) {
      const dateToCheck = new Date();
      dateToCheck.setDate(today.getDate() - i);
      const dayIndex = (dateToCheck.getDay() + 6) % 7;
      
      const daySchedule = plan.dailyTimetable.find(d => d.day.toLowerCase() === dateToCheck.toLocaleString('en-US', { weekday: 'long' }).toLowerCase());
      const originalDayIndex = plan.dailyTimetable.findIndex(d => d.day.toLowerCase() === dateToCheck.toLocaleString('en-US', { weekday: 'long' }).toLowerCase());

      if (!daySchedule || daySchedule.schedule.length === 0) {
         // If there are no study sessions for that day, it doesn't break the streak.
         continue;
      }
      
      const studySlots = daySchedule.schedule.filter(s => s.subject !== "Break");
      if(studySlots.length === 0) continue;


      const allDone = studySlots.every((slot) => {
         const slotIndex = daySchedule.schedule.indexOf(slot);
        return plan.completion[`${originalDayIndex}-${slotIndex}`]
      });

      if(allDone) {
        currentStreak++;
      } else {
        // Streak is broken
        break;
      }
    }
    return currentStreak;
  };

  const streak = useMemo(calculateStreak, [plan]);

  return (
    <Card className="shadow-md border-none mb-6">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-medium">Weekly Streak</CardTitle>
        <Flame className={`w-5 h-5 ${streak > 0 ? 'text-amber-500' : 'text-muted-foreground'}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{streak} Days</div>
        <p className="text-xs text-muted-foreground">
          {streak > 0 ? "You're on a roll! Keep it up." : "Complete a day to start a streak."}
        </p>
      </CardContent>
    </Card>
  );
}
