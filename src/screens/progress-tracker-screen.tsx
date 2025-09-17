
"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { StudyPlan, DaySchedule } from "@/lib/types";
import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProgressTrackerScreenProps {
  onBack: () => void;
  plan: StudyPlan | null;
  onPlanChange: (newPlan: StudyPlan) => void;
}

export function ProgressTrackerScreen({ onBack, plan, onPlanChange }: ProgressTrackerScreenProps) {
  const { toast } = useToast();
  const today = new Date();
  const dayIndex = (today.getDay() + 6) % 7; // Monday = 0
  
  const todaySchedule: DaySchedule | undefined = useMemo(() => plan?.dailyTimetable.find(
    (d, i) => i === dayIndex && d.day.toLowerCase() === today.toLocaleString('en-US', { weekday: 'long' }).toLowerCase()
  ), [plan?.dailyTimetable, dayIndex, today]);

  const handleToggleDone = (slotIndex: number) => {
    if(!plan) return;
    const newPlan = JSON.parse(JSON.stringify(plan));
    const completionKey = `${dayIndex}-${slotIndex}`;
    const wasCompleted = newPlan.completion[completionKey];
    newPlan.completion[completionKey] = !newPlan.completion[completionKey];
    onPlanChange(newPlan);
    if (!wasCompleted) {
        toast({ title: "✨ Progress updated", description: "One more session done!" });
    }
  };

  const calculateCompletion = () => {
    if (!todaySchedule) return 0;
    const studySlots = todaySchedule.schedule.filter(s => s.subject !== "Break");
    if (studySlots.length === 0) return 100;
    
    const completedSlots = studySlots.filter((slot) => {
        const originalIndex = todaySchedule.schedule.indexOf(slot);
        return plan?.completion[`${dayIndex}-${originalIndex}`];
    }).length;

    return (completedSlots / studySlots.length) * 100;
  };
  
  const completionPercentage = calculateCompletion();

  return (
    <div className="flex flex-col h-full">
      <Button variant="ghost" onClick={onBack} className="absolute top-4 left-4 md:top-6 md:left-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>
      <div className="flex-grow flex items-center justify-center">
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle>Today's Progress</CardTitle>
                <CardDescription>Check off your completed sessions for today.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                {todaySchedule && todaySchedule.schedule.length > 0 ? (
                    todaySchedule.schedule.map((slot) => {
                        const originalIndex = plan!.dailyTimetable[dayIndex].schedule.indexOf(slot);
                        return (
                    <div key={originalIndex} className="flex items-center space-x-3 p-2 rounded-md hover:bg-accent">
                        <Checkbox
                        id={`today-${originalIndex}`}
                        checked={plan?.completion[`${dayIndex}-${originalIndex}`] || false}
                        onCheckedChange={() => handleToggleDone(originalIndex)}
                        disabled={slot.subject === 'Break'}
                        />
                        <Label htmlFor={`today-${originalIndex}`} className="flex-grow">
                        <span className="font-medium">{slot.timeSlot}</span> - {slot.subject}
                        {slot.topic && <span className="text-muted-foreground text-sm block">{slot.topic}</span>}
                        </Label>
                    </div>
                    )})
                ) : (
                    <p className="text-muted-foreground text-center py-4">No sessions scheduled for today.</p>
                )}
                </div>
                <div className="mt-6">
                    <div className="flex justify-between items-center mb-1">
                        <Label>Daily Goal</Label>
                        <span className="font-bold">{Math.round(completionPercentage)}%</span>
                    </div>
                    <Progress value={completionPercentage} />
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
