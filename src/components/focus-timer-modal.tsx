
"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { StudyPlan } from "@/lib/types";

interface FocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: StudyPlan;
  onPlanChange: (newPlan: StudyPlan) => void;
}

export function FocusTimerModal({ isOpen, onClose, plan, onPlanChange }: FocusTimerModalProps) {
  const [timer, setTimer] = useState(0);
  const [initialTime, setInitialTime] = useState(0);
  const [customTime, setCustomTime] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [sessionKey, setSessionKey] = useState<string | null>(null);

  const findNextSessionKey = useCallback(() => {
    const today = new Date();
    const dayIndex = (today.getDay() + 6) % 7;
    const todaySchedule = plan.dailyTimetable[dayIndex];
    if (todaySchedule && todaySchedule.day.toLowerCase() === today.toLocaleString('en-US', { weekday: 'long' }).toLowerCase()) {
      const now = today.getHours() * 60 + today.getMinutes();
      for (let i = 0; i < todaySchedule.schedule.length; i++) {
        const slot = todaySchedule.schedule[i];
        const isDone = plan.completion[`${dayIndex}-${i}`];
        
        if (!isDone && slot.subject !== "Break") {
            const timeParts = slot.timeSlot.match(/(\d{1,2}):(\d{2})\s*(am|pm)/i);
            if(timeParts) {
                let startHour = parseInt(timeParts[1], 10);
                const period = timeParts[3].toLowerCase();
                if (period === 'pm' && startHour !== 12) startHour += 12;
                if (period === 'am' && startHour === 12) startHour = 0;
                
                const startTimeInMinutes = startHour * 60 + parseInt(timeParts[2], 10);

                if (startTimeInMinutes >= now) {
                    return `${dayIndex}-${i}`;
                }
            }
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
      if (sessionKey) {
        const newPlan = JSON.parse(JSON.stringify(plan));
        newPlan.completion[sessionKey] = true;
        onPlanChange(newPlan);
      }
      setIsActive(false);
      onClose();
      // Optional: Add a notification/sound
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timer, plan, onPlanChange, sessionKey, onClose]);

  const startTimer = (minutes: number) => {
    if (minutes > 0) {
      const currentSessionKey = findNextSessionKey();
      setSessionKey(currentSessionKey);
      setInitialTime(minutes * 60);
      setTimer(minutes * 60);
      setIsActive(true);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = initialTime > 0 ? ((initialTime - timer) / initialTime) * 100 : 0;

  const handleClose = () => {
    setIsActive(false);
    setTimer(0);
    onClose();
  };
  
  useEffect(() => {
    if(isOpen) {
        setIsActive(false);
        setTimer(0);
        setCustomTime(0);
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Focus Timer</DialogTitle>
          <DialogDescription>Select a duration and start your focus session.</DialogDescription>
        </DialogHeader>
        {isActive ? (
          <div className="flex flex-col items-center justify-center space-y-6 p-8">
            <div className="relative h-48 w-48">
              <svg className="h-full w-full" viewBox="0 0 100 100">
                <circle
                  className="text-gray-200 stroke-current"
                  strokeWidth="10"
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                ></circle>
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
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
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
      </DialogContent>
    </Dialog>
  );
}

    