import { useTutorial } from "@/contexts/TutorialContext";
import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function TutorialButton() {
  const { startTutorial } = useTutorial();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative group"
          onClick={startTutorial}
          id="tutorial-help-button"
        >
          <HelpCircle className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          {/* Subtle animated ring */}
          <span className="absolute inset-0 rounded-md border-2 border-primary/0 group-hover:border-primary/30 transition-all duration-300 scale-100 group-hover:scale-110" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <p className="text-xs">Take a tour</p>
      </TooltipContent>
    </Tooltip>
  );
}
