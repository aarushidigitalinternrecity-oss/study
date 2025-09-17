
"use client";

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { StudyPlan, TimeSlot } from "@/lib/types";

interface AdaptiveUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: StudyPlan;
  onPlanChange: (newPlan: StudyPlan) => void;
}

export function AdaptiveUpdateModal({ isOpen, onClose, plan, onPlanChange }: AdaptiveUpdateModalProps) {
  const missedSessions = useMemo(() => {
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
  }, [plan, isOpen]); // Recalculate when modal opens

  const handleReschedule = (target: "tomorrow" | "weekend") => {
    const newPlan = JSON.parse(JSON.stringify(plan));
    
    const today = new Date();
    let targetDayIndex;

    if (target === "tomorrow") {
      targetDayIndex = (today.getDay() + 7) % 7; // tomorrow
    } else { // weekend
      const currentDay = today.getDay();
      targetDayIndex = (currentDay < 5) ? 5 : 6; // Fri or Sat
    }

    missedSessions.forEach(({ session, dayIndex, slotIndex }) => {
      // Add to target day
      newPlan.dailyTimetable[targetDayIndex].schedule.push(session);
      
      // Remove from original day
      const originalDay = newPlan.dailyTimetable[dayIndex];
      const sessionToRemoveIndex = originalDay.schedule.findIndex((s: TimeSlot) => 
        s.timeSlot === session.timeSlot && s.subject === session.subject && s.topic === session.topic
      );
      if(sessionToRemoveIndex > -1){
        originalDay.schedule.splice(sessionToRemoveIndex, 1);
        
        // Clean up completion data for the shifted indexes
        const newCompletion: Record<string, boolean> = {};
        Object.keys(newPlan.completion).forEach(key => {
            const [d, s] = key.split('-').map(Number);
            if (d !== dayIndex) {
                newCompletion[key] = newPlan.completion[key];
            } else {
                if(s > sessionToRemoveIndex) {
                    newCompletion[`${d}-${s-1}`] = newPlan.completion[key];
                } else if (s < sessionToRemoveIndex) {
                     newCompletion[key] = newPlan.completion[key];
                }
            }
        });
        newPlan.completion = newCompletion;
      }
    });
    
    // Sort the target day's schedule by time
    newPlan.dailyTimetable[targetDayIndex].schedule.sort((a: any, b: any) => {
        const timeA = new Date(`1970/01/01 ${a.timeSlot.split('-')[0].trim()}`);
        const timeB = new Date(`1970/01/01 ${b.timeSlot.split('-')[0].trim()}`);
        return timeA.getTime() - timeB.getTime();
    });

    onPlanChange(newPlan);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adaptive Plan Update</DialogTitle>
          <DialogDescription>
            {missedSessions.length > 0
              ? `You missed ${missedSessions.length} session(s) in the last 2 days. Where should we move them?`
              : "No missed sessions in the last 2 days. Great job!"}
          </DialogDescription>
        </DialogHeader>
        {missedSessions.length > 0 && (
          <>
            <div className="max-h-48 overflow-y-auto my-4 space-y-2">
                {missedSessions.map(({session}, index) => (
                    <div key={index} className="text-sm p-2 bg-muted rounded-md">
                        <span className="font-semibold">{session.subject}:</span> {session.topic || 'General'}
                    </div>
                ))}
            </div>
            <DialogFooter>
              <Button onClick={() => handleReschedule("tomorrow")}>Move to Tomorrow</Button>
              <Button onClick={() => handleReschedule("weekend")}>Move to Weekend</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

    