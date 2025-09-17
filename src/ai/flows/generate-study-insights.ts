'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating study insights based on a user's study plan and progress.
 *
 * @exports `generateStudyInsights` - The main function to trigger the insights generation flow.
 * @exports `StudyInsightsInput` - The TypeScript type definition for the input to the flow.
 * @exports `StudyInsightsOutput` - The TypeScript type definition for the output of the flow.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { StudyPlan } from '@/lib/types';

const StudyInsightsInputSchema = z.object({
  studyPlan: z.any().describe('The user\'s study plan object, including completion data.')
});
export type StudyInsightsInput = z.infer<typeof StudyInsightsInputSchema>;

const StudyInsightsOutputSchema = z.object({
  insights: z.string().describe('A concise, actionable insight based on the study data. e.g., "Chemistry sessions are often skipped, try rescheduling them to the morning."'),
});
export type StudyInsightsOutput = z.infer<typeof StudyInsightsOutputSchema>;

export async function generateStudyInsights(input: { studyPlan: StudyPlan }): Promise<StudyInsightsOutput> {
    const { dailyTimetable, completion } = input.studyPlan;
    const missedSessions: { subject: string, day: string }[] = [];
    const completedSessions: { subject: string, day: string }[] = [];
    
    dailyTimetable.forEach((day, dayIndex) => {
        day.schedule.forEach((slot, slotIndex) => {
            if (slot.subject !== 'Break') {
                const key = `${dayIndex}-${slotIndex}`;
                if(completion[key]) {
                    completedSessions.push({ subject: slot.subject, day: day.day });
                } else {
                    // Consider it missed only if the day is in the past
                    const today = new Date();
                    today.setHours(0,0,0,0);
                    const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                    const scheduleDayIndex = dayOfWeek.indexOf(day.day.toLowerCase());
                    const todayIndex = today.getDay();

                    // Simple assumption: if the day index is before today's index, it's in the past
                    // This doesn't account for week rollovers perfectly but is a good approximation
                    if(scheduleDayIndex < todayIndex) {
                       missedSessions.push({ subject: slot.subject, day: day.day });
                    }
                }
            }
        });
    });
    
    const context = {
        missedSessions,
        completedSessions,
        totalSessions: missedSessions.length + completedSessions.length,
    }

  return studyInsightsFlow(context);
}

const studyInsightsPrompt = ai.definePrompt({
  name: 'studyInsightsPrompt',
  input: { schema: z.any() },
  output: { schema: StudyInsightsOutputSchema },
  prompt: `You are an AI study coach. Analyze the following study data and provide one concise, actionable insight to help the user improve. Frame the insight as a friendly suggestion.

Data:
- Total Sessions Analyzed: {{{totalSessions}}}
- Completed Sessions: {{json completedSessions}}
- Missed Sessions: {{json missedSessions}}

Example Insights:
- "You're doing great in Math on Mondays! Maybe apply the same focus to Physics?"
- "It looks like you often miss Chemistry sessions on Wednesdays. Would moving them to the morning help?"
- "You have a strong streak on weekends! Try to carry that momentum into the start of the week."

Based on the data, generate a new, relevant insight.
`,
});

const studyInsightsFlow = ai.defineFlow(
  {
    name: 'studyInsightsFlow',
    inputSchema: z.any(),
    outputSchema: StudyInsightsOutputSchema,
  },
  async (input) => {
    const { output } = await studyInsightsPrompt(input);
    return output!;
  }
);
