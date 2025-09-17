import type { StudyPlan } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame } from "lucide-react";

export function WeeklyStreak({ plan }: { plan: StudyPlan }) {
  const calculateStreak = () => {
    let streak = 0;
    const today = new Date();
    // Start from yesterday and go back
    for (let i = 1; i <= 7; i++) {
      const dateToCheck = new Date();
      dateToCheck.setDate(today.getDate() - i);
      const dayIndex = (dateToCheck.getDay() + 6) % 7; // Monday = 0
      
      const daySchedule = plan.dailyTimetable[dayIndex];
      if (!daySchedule || daySchedule.schedule.length === 0) continue;

      const allDone = daySchedule.schedule.every((_, slotIndex) => {
        return plan.completion[`${dayIndex}-${slotIndex}`]
      });

      if(allDone) {
        streak++;
      } else {
        // Streak is broken
        break;
      }
    }
    return streak;
  };

  const streak = calculateStreak();

  return (
    <Card className="shadow-md border-none mb-6">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-medium">Weekly Streak</CardTitle>
        <Flame className="w-5 h-5 text-amber-500" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{streak} Days</div>
        <p className="text-xs text-muted-foreground">
          You're on a roll! Keep it up.
        </p>
      </CardContent>
    </Card>
  );
}
