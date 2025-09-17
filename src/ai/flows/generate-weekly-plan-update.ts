
'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating an updated weekly study plan.
 *
 * It analyzes the user's previous week's performance (completed vs. skipped sessions) and
 * generates a new, optimized 7-day schedule that prioritizes weaker subjects while maintaining
 * a balanced load.
 *
 * @exports `generateWeeklyPlanUpdate` - The main function to trigger the plan update flow.
 * @exports `WeeklyPlanUpdateInput` - The TypeScript type for the input.
 * @exports `WeeklyPlanUpdateOutput` - The TypeScript type for the output.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { StudyPlan } from '@/lib/types';

const WeeklyPlanUpdateInputSchema = z.object({
  previousPlan: z.any().describe("The user's study plan from the previous week, including completion data."),
  questionnaireResponses: z.object({
      difficultSubject: z.string(),
      studyHours: z.string(),
      preferredStudyTime: z.string(),
      monthsLeft: z.string(),
      revisionPreference: z.string(),
  }).describe("The user's original questionnaire responses.")
});
export type WeeklyPlanUpdateInput = z.infer<typeof WeeklyPlanUpdateInputSchema>;


const WeeklyPlanUpdateOutputSchema = z.object({
  updatedPlan: z.any().describe('The newly generated 7-day study plan.'),
  changesSummary: z.array(z.string()).describe('A list of strings summarizing the key changes made to the plan (e.g., "Increased focus on Chemistry").'),
});
export type WeeklyPlanUpdateOutput = z.infer<typeof WeeklyPlanUpdateOutputSchema>;


export async function generateWeeklyPlanUpdate(input: WeeklyPlanUpdateInput): Promise<WeeklyPlanUpdateOutput> {
  const { previousPlan, questionnaireResponses } = input;
  
  const skippedSessions: { subject: string, count: number } = previousPlan.dailyTimetable.flatMap((day: any, dayIndex: number) => 
    day.schedule
      .filter((slot: any, slotIndex: number) => {
        const key = `${dayIndex}-${slotIndex}`;
        return slot.subject !== 'Break' && !previousPlan.completion[key];
      })
      .map((slot: any) => slot.subject)
  ).reduce((acc: any, subject: string) => {
    acc[subject] = (acc[subject] || 0) + 1;
    return acc;
  }, {});
  
  const completedSessions: { subject: string, count: number } = previousPlan.dailyTimetable.flatMap((day: any, dayIndex: number) => 
    day.schedule
      .filter((slot: any, slotIndex: number) => {
        const key = `${dayIndex}-${slotIndex}`;
        return slot.subject !== 'Break' && previousPlan.completion[key];
      })
      .map((slot: any) => slot.subject)
  ).reduce((acc: any, subject: string) => {
    acc[subject] = (acc[subject] || 0) + 1;
    return acc;
  }, {});

  const analysis = {
    skippedSessions,
    completedSessions,
    questionnaireResponses
  };

  return weeklyPlanUpdateFlow(analysis);
}

const weeklyPlanUpdatePrompt = ai.definePrompt({
  name: 'weeklyPlanUpdatePrompt',
  input: { schema: z.any() },
  output: { schema: WeeklyPlanUpdateOutputSchema },
  prompt: `You are an expert AI study planner. Your task is to generate a new, optimized 7-day study plan based on the user's performance last week and their original preferences.

**User Preferences:**
- Most Difficult Subject: {{{questionnaireResponses.difficultSubject}}}
- Daily Study Hours: {{{questionnaireResponses.studyHours}}}
- Preferred Study Time: {{{questionnaireResponses.preferredStudyTime}}}
- Exam Timeline: {{{questionnaireResponses.monthsLeft}}} months
- Revision Style: {{{questionnaireResponses.revisionPreference}}}

**Last Week's Performance Analysis:**
- Completed Sessions: {{json completedSessions}}
- Skipped Sessions: {{json skippedSessions}}

**Your Task:**

1.  **Analyze Performance:** Identify subjects that were frequently skipped. These are "weak subjects" and need more attention. Note subjects that were consistently completed, which are "strong subjects".

2.  **Generate a New 7-Day Plan:** Create a new 'dailyTimetable' for the upcoming week (Monday to Sunday).
    *   **Prioritize Weak Subjects:** Schedule more sessions for subjects that were skipped. Give them priority slots, perhaps earlier in the day or during the user's preferred study time.
    *   **Balance the Load:** Do not completely ignore strong subjects. Ensure all core subjects are covered.
    *   **Adhere to Preferences:** Respect the user's daily study hours and preferred time slots.
    *   **Maintain Structure:** The output must be a JSON object containing 'updatedPlan' and 'changesSummary'. The 'updatedPlan' must have a 'dailyTimetable' field, which is an array of day objects, each with a 'day' and a 'schedule' array. Each schedule item needs a 'timeSlot' and 'subject'.

3.  **Summarize Changes:** Create a 'changesSummary' array containing short, clear strings explaining the adjustments.
    *   **Example:** ["⚡ Increased focus on Chemistry due to missed sessions.", "📉 Slightly reduced Physics to balance the schedule.", "👍 Kept Math schedule consistent due to strong performance."]

**Important Rules:**
- If there was zero activity (no completed or skipped sessions), generate a fresh, balanced plan based on the original questionnaire and add a summary message like "No activity last week, starting fresh!".
- The generated plan must cover 7 days, from Monday to Sunday.
- The final output must be a valid JSON object matching the specified output schema.
`,
});

const weeklyPlanUpdateFlow = ai.defineFlow(
  {
    name: 'weeklyPlanUpdateFlow',
    inputSchema: z.any(),
    outputSchema: WeeklyPlanUpdateOutputSchema,
  },
  async (input) => {
    const { output } = await weeklyPlanUpdatePrompt(input);
    return output!;
  }
);
