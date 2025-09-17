
"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import type { StudyPlan, TimeSlot } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AdaptivePlanScreenProps {
  onBack: () => void;
  plan: StudyPlan | null;
  onPlanChange: (newPlan: StudyPlan) => void;
}

export function AdaptivePlanScreen({ onBack, plan, onPlanChange }: AdaptivePlanScreenProps) {
  const { toast } = useToast();
  
  const missedSessions = useMemo(() => {
    if (!plan) return [];
    const sessions: Array<{ session: TimeSlot; dayIndex: number; slotIndex: number }> = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 1; i <= 2; i++) {
      const dateToCheck = new Date();
      dateToCheck.setDate(today.getDate() - i);
      const dayIndex = (dateToCheck.getDay() + 6) % 7;
      
      const daySchedule = plan.dailyTimetable[dayIndex];
      const dayName = dateToCheck.toLocaleString('en-US', { weekday: 'long' });

      if (daySchedule && daySchedule.day.toLowerCase() === dayName.toLowerCase()) {
        daySchedule.schedule.forEach((session, slotIndex) => {
          const completionKey = `${dayIndex}-${slotIndex}`;
          if (session.subject !== "Break" && !plan.completion[completionKey]) {
            sessions.push({ session, dayIndex, slotIndex });
          }
        });
      }
    }
    return sessions;
  }, [plan]);

  const handleReschedule = (target: "tomorrow" | "weekend") => {
    if(!plan) return;
    
    const newPlan = JSON.parse(JSON.stringify(plan));
    
    const today = new Date();
    let targetDayIndex;

    if (target === "tomorrow") {
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      targetDayIndex = (tomorrow.getDay() + 6) % 7; 
    } else { // weekend
      const currentDay = today.getDay(); // Sunday is 0, Saturday is 6
      if (currentDay >= 0 && currentDay <= 5) { // Sun-Fri, move to Saturday
        targetDayIndex = 5; // Saturday
      } else { // Saturday, move to next Saturday
        targetDayIndex = 5;
      }
    }

    missedSessions.forEach(({ session }) => {
      newPlan.dailyTimetable[targetDayIndex].schedule.push(session);
    });

    missedSessions.reverse().forEach(({dayIndex, slotIndex}) => {
        newPlan.dailyTimetable[dayIndex].schedule.splice(slotIndex, 1);
    });
    
    newPlan.dailyTimetable[targetDayIndex].schedule.sort((a: any, b: any) => {
        const timeA = new Date(`1970/01/01 ${a.timeSlot.split('-')[0].trim().replace(/\s/g, '')}`);
        const timeB = new Date(`1970/01/01 ${b.timeSlot.split('-')[0].trim().replace(/\s/g, '')}`);
        return timeA.getTime() - timeB.getTime();
    });

    const newCompletion: Record<string, boolean> = {};
    newPlan.dailyTimetable.forEach((day:any, dayIdx:number) => {
        day.schedule.forEach((slot:any, slotIdx:number) => {
            const oldKey = Object.keys(plan.completion).find(key => {
                const [d, s] = key.split('-').map(Number);
                const oldSlot = plan.dailyTimetable[d]?.schedule[s];
                return oldSlot && oldSlot.subject === slot.subject && oldSlot.timeSlot === slot.timeSlot && oldSlot.topic === slot.topic;
            });
            if(oldKey && plan.completion[oldKey]){
                newCompletion[`${dayIdx}-${slotIdx}`] = true;
            }
        })
    });
    newPlan.completion = newCompletion;

    onPlanChange(newPlan);
    toast({ title: "📅 Session rescheduled", description: `Moved ${missedSessions.length} sessions to ${target}.` });
    onBack();
  };

  return (
    <div className="flex flex-col h-full">
      <Button variant="ghost" onClick={onBack} className="absolute top-4 left-4 md:top-6 md:left-6">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>
      <div className="flex-grow flex items-center justify-center">
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle>Adaptive Plan Update</CardTitle>
                 <CardDescription>
                    {missedSessions.length > 0
                    ? `You missed ${missedSessions.length} session(s) in the last 2 days. Where should we move them?`
                    : "You are fully on track 🎉"}
                </CardDescription>
            </CardHeader>
            {missedSessions.length > 0 && (
            <>
                <CardContent>
                    <div className="max-h-48 overflow-y-auto my-4 space-y-2">
                        {missedSessions.map(({session}, index) => (
                            <div key={index} className="text-sm p-2 bg-muted rounded-md">
                                <span className="font-semibold">{session.subject}:</span> {session.topic || 'General'}
                            </div>
                        ))}
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                    <Button onClick={() => handleReschedule("tomorrow")}>Move to Tomorrow</Button>
                    <Button onClick={() => handleReschedule("weekend")}>Move to Weekend</Button>
                </CardFooter>
            </>
            )}
        </Card>
      </div>
    </div>
  );
}
