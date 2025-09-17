
"use client";

import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Award,
  BarChart,
  Edit,
  Flame,
  LineChart,
  Plus,
  RefreshCcw,
  Target,
  Timer,
} from "lucide-react";
import useLocalStorage from "@/hooks/use-local-storage";
import type { StudyPlan } from "@/lib/types";
import { FocusTimerModal } from "./focus-timer-modal";
import { AddSessionModal } from "./add-session-modal";
import { TodaysProgressModal } from "./todays-progress-modal";
import { AdaptiveUpdateModal } from "./adaptive-update-modal";

export function DashboardView() {
  const [plan, setPlan] = useLocalStorage<StudyPlan | null>("studyPlan", null);
  const [isFocusTimerOpen, setFocusTimerOpen] = useState(false);
  const [isAddSessionOpen, setAddSessionOpen] = useState(false);
  const [isTodaysProgressOpen, setTodaysProgressOpen] = useState(false);
  const [isAdaptiveUpdateOpen, setAdaptiveUpdateOpen] = useState(false);

  const quickActions = [
    { text: "Focus Timer", icon: Timer, action: () => setFocusTimerOpen(true) },
    { text: "Adaptive Update", icon: RefreshCcw, action: () => setAdaptiveUpdateOpen(true) },
    { text: "Today's Goals", icon: Target, action: () => setTodaysProgressOpen(true) },
    { text: "Add Session", icon: Plus, action: () => setAddSessionOpen(true) },
    { text: "Edit Plan", icon: Edit, action: () => {} }, // Assuming this navigates or similar
  ];

  const { weeklyCompletion, streak, nextSession, achievement } = useMemo(() => {
    if (!plan) {
      return {
        weeklyCompletion: 0,
        streak: 0,
        nextSession: "No plan found",
        achievement: "Create a plan to start!",
      };
    }

    const today = new Date();
    const dayOfWeek = today.getDay(); // Sunday - 0, Monday - 1
    const adjustedDayIndex = (dayOfWeek === 0 ? 6 : dayOfWeek - 1); // Monday - 0

    // Calculate weekly completion
    const totalSlots = plan.dailyTimetable.reduce((acc, day) => acc + day.schedule.filter(s => s.subject !== "Break").length, 0);
    const completedSlots = Object.values(plan.completion).filter(Boolean).length;
    const weeklyCompletion = totalSlots > 0 ? (completedSlots / totalSlots) * 100 : 0;

    // Find next session
    let nextSessionStr = "All sessions done!";
    const todaySchedule = plan.dailyTimetable[adjustedDayIndex];
    if (todaySchedule && todaySchedule.day.toLowerCase() === today.toLocaleString('en-US', { weekday: 'long' }).toLowerCase()) {
      const now = today.getHours() * 60 + today.getMinutes();
      for (let i = 0; i < todaySchedule.schedule.length; i++) {
        const slot = todaySchedule.schedule[i];
        const isDone = plan.completion[`${adjustedDayIndex}-${i}`];
        const timeParts = slot.timeSlot.match(/(\d{1,2})(:(\d{2}))?\s*-\s*(\d{1,2})(:(\d{2}))?\s*(am|pm)/i);
        
        if (!isDone && timeParts) {
           let startHour = parseInt(timeParts[1], 10);
           const endPeriod = timeParts[7].toLowerCase();
           if(endPeriod === 'pm' && startHour !== 12) startHour+=12;
           if(endPeriod === 'am' && startHour === 12) startHour=0;
           
           const startTimeInMinutes = startHour * 60 + (parseInt(timeParts[3] || "0", 10));

           if (startTimeInMinutes >= now) {
             nextSessionStr = `${slot.subject} - ${slot.timeSlot}`;
             break;
           }
        }
      }
    }

    // Calculate streak (simplified)
    const streak = 0; // Placeholder for now

    // Determine achievement
    let achievementStr = "Keep going!";
    if (weeklyCompletion >= 70) achievementStr = "70% Weekly Completion";
    if (weeklyCompletion === 100) achievementStr = "100% Complete! Great job!";
    

    return {
      weeklyCompletion: Math.round(weeklyCompletion),
      streak, // You can implement a more detailed streak calculation here
      nextSession: nextSessionStr,
      achievement: achievementStr,
    };
  }, [plan]);

  const motivation = "The secret to getting ahead is getting started.";

  return (
    <div className="space-y-6">
      <Card className="w-full shadow-lg border-none bg-gradient-to-br from-primary/80 to-accent/80 text-black">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">StudyFlow</CardTitle>
          <CardDescription className="text-black/90">
            Your personalized study coach
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center italic text-black/90">"{motivation}"</p>
          <div className="p-3 bg-black/20 rounded-lg text-center">
            <h4 className="font-semibold text-white">Next Session:</h4>
            <p className="font-bold text-white">{nextSession}</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">
              Weekly Completion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{weeklyCompletion}%</div>
            <Progress value={weeklyCompletion} className="h-2 mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Current Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Flame className="w-7 h-7 text-amber-500" />
              <div className="text-2xl font-bold">{streak} Days</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
          {quickActions.map((action, index) => (
            <div key={index} className="flex flex-col items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-14 w-14 rounded-full"
                onClick={action.action}
                disabled={!plan && action.text !== 'Edit Plan'}
              >
                <action.icon className="h-6 w-6" />
              </Button>
              <span className="text-sm font-medium">{action.text}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      
      {plan && (
        <>
          <FocusTimerModal
            isOpen={isFocusTimerOpen}
            onClose={() => setFocusTimerOpen(false)}
            plan={plan}
            onPlanChange={setPlan}
          />
          <AddSessionModal
            isOpen={isAddSessionOpen}
            onClose={() => setAddSessionOpen(false)}
            plan={plan}
            onPlanChange={setPlan}
          />
          <TodaysProgressModal
             isOpen={isTodaysProgressOpen}
             onClose={() => setTodaysProgressOpen(false)}
             plan={plan}
             onPlanChange={setPlan}
          />
          <AdaptiveUpdateModal
            isOpen={isAdaptiveUpdateOpen}
            onClose={() => setAdaptiveUpdateOpen(false)}
            plan={plan}
            onPlanChange={setPlan}
          />
        </>
      )}


      <Card>
        <CardHeader>
          <CardTitle>Reports</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 p-3 rounded-lg bg-accent/50">
            <BarChart className="w-6 h-6 text-primary" />
            <p>Weekly Subject Breakdown (Coming Soon)</p>
          </div>
          <div className="flex items-center gap-4 p-3 rounded-lg bg-accent/50">
            <LineChart className="w-6 h-6 text-primary" />
            <p>Daily Completion Trend (Coming Soon)</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 p-4 rounded-lg bg-amber-400/20">
            <Award className="w-8 h-8 text-amber-500" />
            <div>
              <h4 className="font-bold">On Fire!</h4>
              <p className="text-sm text-muted-foreground">{achievement}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

    