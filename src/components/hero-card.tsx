
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle2, ListTodo, Target, Timer, TrendingUp } from "lucide-react";

const features = [
  { name: "Custom Study Plan", icon: ListTodo },
  { name: "Progress Tracker", icon: Target },
  { name: "Adaptive Updates", icon: CheckCircle2 },
  { name: "Focus Timer", icon: Timer },
  { name: "Analytics", icon: TrendingUp },
];

export function HeroCard({ nextSession, motivation }: { nextSession: string, motivation: string }) {
  return (
    <Card className="w-full shadow-lg border-none bg-gradient-to-br from-primary/80 to-accent/80 text-black">
      <CardHeader>
        <CardTitle className="text-3xl font-bold text-black">Smart Study Planner</CardTitle>
        <CardDescription className="text-black/90 text-base">
          Your personalized study coach
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2">
              <feature.icon className="h-5 w-5 text-black" />
              <span className="font-medium text-black">{feature.name}</span>
            </li>
          ))}
        </ul>
        <div className="p-3 bg-black/20 rounded-lg text-center mt-4">
            <h4 className="font-semibold text-white">Next Session:</h4>
            <p className="font-bold text-white">{nextSession}</p>
        </div>
        <p className="text-center italic text-black/90 pt-2">"{motivation}"</p>
      </CardContent>
    </Card>
  );
}

