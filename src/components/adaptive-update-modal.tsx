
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
    if (!isOpen) return [];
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
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      targetDayIndex = (tomorrow.getDay() + 6) % 7; 
    } else { // weekend
      const currentDay = today.getDay(); // Sunday is 0, Saturday is 6
      if (currentDay >= 0 && currentDay <= 5) { // Sun-Fri, move to Saturday
        targetDayIndex = 5; // Saturday
      } else { // Saturday, move to next Saturday (or a placeholder logic)
        targetDayIndex = 5; // Default to Saturday
      }
    }

    missedSessions.forEach(({ session }) => {
      // Add to target day
      newPlan.dailyTimetable[targetDayIndex].schedule.push(session);
    });

    missedSessions.reverse().forEach(({dayIndex, slotIndex}) => {
        // Remove from original day
        newPlan.dailyTimetable[dayIndex].schedule.splice(slotIndex, 1);
    });
    
    // Sort the target day's schedule by time
    newPlan.dailyTimetable[targetDayIndex].schedule.sort((a: any, b: any) => {
        const timeA = new Date(`1970/01/01 ${a.timeSlot.split('-')[0].trim().replace(/\s/g, '')}`);
        const timeB = new Date(`1970/01/01 ${b.timeSlot.split('-')[0].trim().replace(/\s/g, '')}`);
        return timeA.getTime() - timeB.getTime();
    });

    // Re-index completion data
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
              : "You are fully on track 🎉"}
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
