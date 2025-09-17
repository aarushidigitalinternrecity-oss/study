import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ClipboardList, TrendingUp, RefreshCcw, Timer, BarChart } from "lucide-react";

const features = [
  { text: "Custom Study Plan", icon: ClipboardList },
  { text: "Progress Tracker", icon: TrendingUp },
  { text: "Adaptive Updates", icon: RefreshCcw },
  { text: "Focus Timer", icon: Timer },
  { text: "Analytics", icon: BarChart },
];

export function HeroCard() {
  return (
    <Card className="w-full shadow-lg border-none bg-gradient-to-br from-primary/80 to-accent/60 text-primary-foreground">
      <CardHeader>
        <CardTitle className="text-3xl font-bold text-white">Smart Study Planner</CardTitle>
        <CardDescription className="text-primary-foreground/90 text-base">
          Your personalized study coach
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
          {features.map((feature, index) => (
            <li key={index} className="flex flex-col items-center gap-2">
              <div className="flex items-center justify-center w-12 h-12 bg-white/20 rounded-full">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium text-white">{feature.text}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
