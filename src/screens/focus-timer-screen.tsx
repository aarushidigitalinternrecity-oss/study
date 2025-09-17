
"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { StudyPlan } from "@/lib/types";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface FocusTimerScreenProps {
  onBack: () => void;
  plan: StudyPlan | null;
  onPlanChange: (newPlan: StudyPlan) => void;
}

export function FocusTimerScreen({ onBack, plan, onPlanChange }: FocusTimerScreenProps) {
  const { toast } = useToast();
  const [timer, setTimer] = useState(0);
  const [initialTime, setInitialTime] = useState(0);
  const [customTime, setCustomTime] = useState(25);
  const [isActive, setIsActive] = useState(false);
  const [sessionKey, setSessionKey] = useState<string | null>(null);

  const findNextSessionKey = useCallback(() => {
    if (!plan) return null;
    const today = new Date();
    const dayIndex = (today.getDay() + 6) % 7;
    const todaySchedule = plan.dailyTimetable[dayIndex];
    if (todaySchedule && todaySchedule.day.toLowerCase() === today.toLocaleString('en-US', { weekday: 'long' }).toLowerCase()) {
      for (let i = 0; i < todaySchedule.schedule.length; i++) {
        const slot = todaySchedule.schedule[i];
        const isDone = plan.completion[`${dayIndex}-${i}`];
        if (!isDone && slot.subject !== "Break") {
            return `${dayIndex}-${i}`;
        }
      }
    }
    return null;
  }, [plan]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timer > 0) {
      interval = setInterval(() => {
        setTimer((t) => t - 1);
      }, 1000);
    } else if (isActive && timer === 0) {
      if (sessionKey && plan) {
        const newPlan = JSON.parse(JSON.stringify(plan));
        newPlan.completion[sessionKey] = true;
        onPlanChange(newPlan);
        toast({ title: "✨ Progress updated", description: "Session marked as complete!" });
      }
      setIsActive(false);
      onBack();
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timer, plan, onPlanChange, sessionKey, onBack, toast]);

  const startTimer = (minutes: number) => {
    if (minutes > 0) {
      const currentSessionKey = findNextSessionKey();
      if (currentSessionKey) {
        setSessionKey(currentSessionKey);
        setInitialTime(minutes * 60);
        setTimer(minutes * 60);
        setIsActive(true);
        toast({ title: "✅ Timer started", description: `Focus for ${minutes} minutes!` });
      } else {
        toast({ variant: "destructive", title: "No upcoming sessions", description: "There are no sessions to start a timer for." });
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = initialTime > 0 ? ((initialTime - timer) / initialTime) * 100 : 0;
  
  return (
    <div className="flex flex-col h-full items-center justify-center text-center">
        <Button variant="ghost" onClick={onBack} className="absolute top-4 left-4 md:top-6 md:left-6">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>

        {isActive ? (
          <div className="flex flex-col items-center justify-center space-y-6 p-8">
            <div className="relative h-48 w-48">
              <svg className="h-full w-full" viewBox="0 0 100 100">
                <circle className="text-gray-200 stroke-current" strokeWidth="10" cx="50" cy="50" r="40" fill="transparent"></circle>
                <circle
                  className="text-primary stroke-current"
                  strokeWidth="10"
                  strokeLinecap="round"
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  strokeDasharray={(2 * Math.PI * 40).toString()}
                  strokeDashoffset={((2 * Math.PI * 40) * (1 - progress / 100)).toString()}
                  transform="rotate(-90 50 50)"
                ></circle>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl font-bold">{formatTime(timer)}</span>
              </div>
            </div>
            <Button onClick={() => setIsActive(false)} variant="destructive">Stop</Button>
          </div>
        ) : (
          <div className="space-y-4 max-w-sm w-full">
             <h2 className="text-xl font-semibold">Start a Focus Session</h2>
             <p className="text-muted-foreground">Select a duration to begin your study timer.</p>
            <div className="grid grid-cols-2 gap-4 pt-4">
              <Button onClick={() => startTimer(25)} size="lg">25 min</Button>
              <Button onClick={() => startTimer(45)} size="lg">45 min</Button>
            </div>
            <div className="flex items-center space-x-2">
              <Input
                type="number"
                placeholder="Custom minutes"
                value={customTime || ''}
                onChange={(e) => setCustomTime(parseInt(e.target.value, 10))}
              />
              <Button onClick={() => startTimer(customTime)}>Start</Button>
            </div>
          </div>
        )}
    </div>
  );
}
