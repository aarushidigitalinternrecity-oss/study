
"use client";

import { useMemo, useState, useEffect } from "react";
import type { StudyPlan } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Flame, BrainCircuit } from "lucide-react";
import { generateStudyInsights } from "@/ai/flows/generate-study-insights";
import { LoadingSpinner } from "@/components/loading-spinner";

interface AnalyticsScreenProps {
  plan: StudyPlan | null;
}

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function AnalyticsScreen({ plan }: AnalyticsScreenProps) {
  const [insights, setInsights] = useState("");
  const [isLoadingInsights, setIsLoadingInsights] = useState(true);

  const {
    weeklyHours,
    subjectPerformance,
    completionRate,
    focusEfficiency,
    streak,
  } = useMemo(() => {
    if (!plan)
      return {
        weeklyHours: [],
        subjectPerformance: [],
        completionRate: { completed: 0, total: 0, percentage: 0 },
        focusEfficiency: { avg_length: 0, num_completed: 0 },
        streak: 0,
      };

    // Weekly Hours
    const weeklyHoursData = plan.dailyTimetable.map((day, dayIndex) => {
      const hours = day.schedule.reduce((acc, slot) => {
        if (slot.subject !== "Break") {
          const timeParts = slot.timeSlot.split("-");
          const startTime = new Date(`1970/01/01 ${timeParts[0].trim()}`);
          const endTime = new Date(`1970/01/01 ${timeParts[1].trim()}`);
          const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
          return acc + duration;
        }
        return acc;
      }, 0);
      return { name: day.day.substring(0, 3), hours: parseFloat(hours.toFixed(1)) };
    });

    // Subject Performance
    const subjectMap: { [key: string]: number } = {};
    let totalStudySlots = 0;
    plan.dailyTimetable.forEach((day) => {
      day.schedule.forEach((slot) => {
        if (slot.subject !== "Break") {
          totalStudySlots++;
          subjectMap[slot.subject] = (subjectMap[slot.subject] || 0) + 1;
        }
      });
    });
    const subjectPerformanceData = Object.entries(subjectMap).map(
      ([name, value]) => ({ name, value })
    );

    // Completion Rate
    const completedSlots = Object.values(plan.completion).filter(Boolean).length;
    const completionPercentage = totalStudySlots > 0 ? (completedSlots / totalStudySlots) * 100 : 0;
    const completionRateData = {
      completed: completedSlots,
      total: totalStudySlots,
      percentage: Math.round(completionPercentage),
    };
    
    // Focus Efficiency (Placeholder - requires timer integration)
    const focusEfficiencyData = { avg_length: 25, num_completed: completedSlots };

    // Streak
    let currentStreak = 0;
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    for (let i = 0; i < 7; i++) {
        const dateToCheck = new Date(todayDate);
        dateToCheck.setDate(todayDate.getDate() - i);
        const dayIndex = (dateToCheck.getDay() + 6) % 7;
        const daySchedule = plan.dailyTimetable[dayIndex];
        if (daySchedule && daySchedule.day.toLowerCase() === dateToCheck.toLocaleString('en-US', { weekday: 'long' }).toLowerCase()) {
            const studySlots = daySchedule.schedule.filter(s => s.subject !== "Break");
            if (studySlots.length === 0) { if (i > 0) continue; else break; }
            const completedCount = studySlots.filter((slot) => {
                const originalIndex = daySchedule.schedule.indexOf(slot);
                return plan.completion[`${dayIndex}-${originalIndex}`];
            }).length;
            const completionPercentage = (completedCount / studySlots.length) * 100;
            if (completionPercentage >= 70) { currentStreak++; } else { break; }
        } else { break; }
    }

    return { weeklyHours: weeklyHoursData, subjectPerformance: subjectPerformanceData, completionRate: completionRateData, focusEfficiency: focusEfficiencyData, streak: currentStreak };
  }, [plan]);

  useEffect(() => {
    async function fetchInsights() {
      if (plan) {
        try {
          setIsLoadingInsights(true);
          const result = await generateStudyInsights({ studyPlan: plan });
          setInsights(result.insights);
        } catch (error) {
          console.error("Failed to generate insights:", error);
          setInsights("Could not generate insights at this time.");
        } finally {
          setIsLoadingInsights(false);
        }
      } else {
        setInsights("Create a study plan to generate personalized insights.");
        setIsLoadingInsights(false);
      }
    }
    fetchInsights();
  }, [plan]);

  if (!plan) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-muted-foreground">
          No study plan found. Go to the "Study Plan" tab to create one.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="w-full bg-gradient-to-br from-primary/80 to-accent/80 text-primary-foreground border-none shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-white">
            📊 Your Study Analytics
          </CardTitle>
          <CardDescription className="text-white/90">
            Track, Improve, Succeed
          </CardDescription>
        </CardHeader>
      </Card>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Study Hours Breakdown</CardTitle>
            <CardDescription>Hours studied per day this week.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weeklyHours}>
                <XAxis dataKey="name" stroke="hsl(var(--foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--background))",
                    borderColor: "hsl(var(--border))",
                  }}
                />
                <Bar dataKey="hours" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Streak Tracker</CardTitle>
            <CardDescription>Your current daily study streak.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center gap-2">
            <Flame className={`w-16 h-16 ${streak > 0 ? "text-amber-500" : "text-muted-foreground"}`} />
            <div className="text-4xl font-bold">{streak} Days</div>
             <p className="text-sm text-muted-foreground text-center">
                {streak > 0 ? "You're on fire! Keep the momentum." : "Complete a day with 70%+ to start a streak."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Subject-Wise Performance</CardTitle>
            <CardDescription>Distribution of study sessions.</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={subjectPerformance}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  fontSize={12}
                >
                  {subjectPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--background))",
                    borderColor: "hsl(var(--border))",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Completion Rate</CardTitle>
            <CardDescription>Planned vs. completed sessions.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <div className="relative h-36 w-36">
              <svg className="h-full w-full" viewBox="0 0 100 100">
                <circle className="text-gray-200 dark:text-gray-700 stroke-current" strokeWidth="10" cx="50" cy="50" r="40" fill="transparent"></circle>
                <circle
                  className="text-primary stroke-current"
                  strokeWidth="10"
                  strokeLinecap="round"
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  strokeDasharray={(2 * Math.PI * 40).toString()}
                  strokeDashoffset={((2 * Math.PI * 40) * (1 - completionRate.percentage / 100)).toString()}
                  transform="rotate(-90 50 50)"
                ></circle>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{completionRate.percentage}%</span>
                 <span className="text-xs text-muted-foreground">Completed</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Focus Efficiency</CardTitle>
            <CardDescription>Your Pomodoro stats.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-center">
            <div className="text-3xl font-bold">{focusEfficiency.num_completed}</div>
            <p className="text-sm text-muted-foreground">Sessions completed</p>
            <div className="text-3xl font-bold pt-2">{focusEfficiency.avg_length} min</div>
            <p className="text-sm text-muted-foreground">Average session</p>
          </CardContent>
        </Card>

         <Card className="md:col-span-2 lg:col-span-3">
          <CardHeader className="flex flex-row items-center gap-4">
            <BrainCircuit className="w-8 h-8 text-primary" />
            <div>
              <CardTitle>AI-Generated Insights</CardTitle>
              <CardDescription>Personalized tips to boost your study efficiency.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingInsights ? (
              <div className="flex items-center gap-2">
                <LoadingSpinner />
                <p className="text-muted-foreground">Generating insights...</p>
              </div>
            ) : (
              <p className="text-sm italic">"{insights}"</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
