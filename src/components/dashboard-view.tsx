
"use client";

import { useMemo, useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Award,
  BarChart,
  Flame,
  LineChart,
  CheckCircle2,
  Timer,
  PlusCircle,
  CalendarCheck,
  Calendar,
} from "lucide-react";
import useLocalStorage from "@/hooks/use-local-storage";
import type { StudyPlan } from "@/lib/types";
import { HeroCard } from "./hero-card";
import type { Screen } from "@/app/page";

export function DashboardView({ navigateTo, plan: currentPlan }: { navigateTo: (screen: Screen) => void, plan: StudyPlan | null }) {
  const [plan] = useLocalStorage<StudyPlan | null>("studyPlan", currentPlan);
  const [lastWeeklyUpdate, setLastWeeklyUpdate] = useLocalStorage<string | null>("lastWeeklyUpdate", null);
  const [showWeeklyUpdateCard, setShowWeeklyUpdateCard] = useState(false);

  useEffect(() => {
    const today = new Date();
    const lastUpdateDate = lastWeeklyUpdate ? new Date(lastWeeklyUpdate) : null;
    const isMonday = today.getDay() === 1;

    if (isMonday) {
        if (!lastUpdateDate || (today.getTime() - lastUpdateDate.getTime()) > 6 * 24 * 60 * 60 * 1000) {
            setShowWeeklyUpdateCard(true);
        }
    }
  }, [lastWeeklyUpdate]);

  const handleReviewPlan = () => {
    navigateTo("WeeklyReview");
    const today = new Date();
    setLastWeeklyUpdate(today.toISOString());
    setShowWeeklyUpdateCard(false);
  }

  const { weeklyCompletion, streak, nextSession, achievement, todayCompletion } = useMemo(() => {
    if (!plan) {
      return {
        weeklyCompletion: 0,
        streak: 0,
        nextSession: "No plan found",
        achievement: "Create a plan to start!",
        todayCompletion: 0,
      };
    }

    const today = new Date();
    const dayOfWeek = today.getDay(); // Sunday - 0, Monday - 1
    const adjustedDayIndex = (dayOfWeek === 0 ? 6 : dayOfWeek - 1); // Monday - 0

    // Calculate weekly completion
    const totalSlots = plan.dailyTimetable.reduce((acc, day) => acc + day.schedule.filter(s => s.subject !== "Break").length, 0);
    const completedSlots = Object.values(plan.completion).filter(Boolean).length;
    const weeklyCompletion = totalSlots > 0 ? (completedSlots / totalSlots) * 100 : 0;
    
    // Calculate today's completion
    const todaySchedule = plan.dailyTimetable[adjustedDayIndex];
    let todayCompletion = 0;
    if(todaySchedule && todaySchedule.day.toLowerCase() === today.toLocaleString('en-US', { weekday: 'long' }).toLowerCase()) {
      const todayStudySlots = todaySchedule.schedule.filter(s => s.subject !== "Break");
      if(todayStudySlots.length > 0) {
          const completedToday = todayStudySlots.filter((slot) => {
              const slotIndex = todaySchedule.schedule.indexOf(slot);
              return plan.completion[`${adjustedDayIndex}-${slotIndex}`];
          }).length;
          todayCompletion = (completedToday / todayStudySlots.length) * 100;
      }
    }


    // Find next session
    let nextSessionStr = "All sessions done for today!";
    if (todaySchedule && todaySchedule.day.toLowerCase() === today.toLocaleString('en-US', { weekday: 'long' }).toLowerCase()) {
      const now = new Date();
      for (let i = 0; i < todaySchedule.schedule.length; i++) {
        const slot = todaySchedule.schedule[i];
        const isDone = plan.completion[`${adjustedDayIndex}-${i}`];
        
        if (!isDone && slot.subject !== "Break") {
          const timeParts = slot.timeSlot.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)/i);
          if (timeParts) {
            let startHour = parseInt(timeParts[1], 10);
            const startMinutes = timeParts[2] ? parseInt(timeParts[2], 10) : 0;
            const period = timeParts[3].toLowerCase();
            if (period === 'pm' && startHour !== 12) startHour += 12;
            if (period === 'am' && startHour === 12) startHour = 0;
            
            const sessionStartTime = new Date();
            sessionStartTime.setHours(startHour, startMinutes, 0, 0);

            if (sessionStartTime > now) {
              nextSessionStr = `${slot.subject} at ${slot.timeSlot}`;
              break;
            }
          }
        }
      }
    }


    // Calculate streak
    let currentStreak = 0;
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
        const dateToCheck = new Date(todayDate);
        dateToCheck.setDate(todayDate.getDate() - i);
        const dayIndex = (dateToCheck.getDay() + 6) % 7;
        
        const daySchedule = plan.dailyTimetable.find(d => d.day.toLowerCase() === dateToCheck.toLocaleString('en-US', { weekday: 'long' }).toLowerCase());

        if (daySchedule) {
            const studySlots = daySchedule.schedule.filter(s => s.subject !== "Break");
            if (studySlots.length === 0) {
                if (i > 0) continue; // Don't count rest days as part of the streak unless it's today.
                else break;
            }

            const dayInPlanIndex = plan.dailyTimetable.findIndex(d => d.day === daySchedule.day);
            const completedCount = studySlots.filter((slot) => {
                const originalIndex = daySchedule.schedule.indexOf(slot);
                return plan.completion[`${dayInPlanIndex}-${originalIndex}`];
            }).length;
            
            const completionPercentage = (completedCount / studySlots.length) * 100;

            if (completionPercentage >= 70) {
                currentStreak++;
            } else {
                break; // Streak is broken
            }
        } else {
            break;
        }
    }


    // Determine achievement
    let achievementStr = "Keep going!";
    if (weeklyCompletion >= 70) achievementStr = "70% Weekly Completion";
    if (weeklyCompletion === 100) achievementStr = "100% Complete! Great job!";
    

    return {
      weeklyCompletion: Math.round(weeklyCompletion),
      streak: currentStreak,
      nextSession: nextSessionStr,
      achievement: achievementStr,
      todayCompletion: Math.round(todayCompletion)
    };
  }, [plan]);

  const motivation = "The secret to getting ahead is getting started.";

  const quickActions = [
    { name: "Focus Timer", icon: Timer, action: () => navigateTo("FocusTimer") },
    { name: "Adaptive Update", icon: CheckCircle2, action: () => navigateTo("AdaptivePlan") },
    { name: "Today's Progress", icon: CalendarCheck, action: () => navigateTo("ProgressTracker") },
    { name: "Add Session", icon: PlusCircle, action: () => navigateTo("AddSession") },
  ];


  return (
    <div className="space-y-6">
      {showWeeklyUpdateCard && (
        <Card className="w-full shadow-lg border-none bg-gradient-to-br from-green-400 to-blue-500 text-white">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-white flex items-center gap-2"><Calendar /> Your New Weekly Plan is Ready!</CardTitle>
            <p className="text-white/90 text-base">Based on last week’s progress, here’s your personalized plan.</p>
          </CardHeader>
          <CardContent>
            <Button onClick={handleReviewPlan} className="bg-white text-blue-500 hover:bg-white/90">Review Plan</Button>
          </CardContent>
        </Card>
      )}

      <HeroCard nextSession={nextSession} motivation={motivation} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">
              Today's Completion
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayCompletion}%</div>
            <Progress value={todayCompletion} className="h-2 mt-2" />
          </CardContent>
        </Card>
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
      </div>
      
      <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Current Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Flame className={`w-7 h-7 ${streak > 0 ? 'text-amber-500' : 'text-muted-foreground'}`} />
              <div className="text-2xl font-bold">{streak} Days</div>
            </div>
          </CardContent>
        </Card>

       <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          {quickActions.map(action => (
             <button key={action.name} onClick={action.action} className="flex flex-col items-center justify-center gap-2 p-4 rounded-lg bg-accent/50 hover:bg-accent transition-colors">
                <action.icon className="w-8 h-8 text-primary" />
                <span className="text-sm font-medium text-center">{action.name}</span>
            </button>
          ))}
        </CardContent>
      </Card>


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
