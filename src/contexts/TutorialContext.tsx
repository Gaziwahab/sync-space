import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

const STORAGE_KEY = "syncspace_tutorial_seen";

export interface TutorialStep {
  id: string;
  title: string;
  description: string;
  targetSelector?: string; // data-tutorial attribute value — if null, shows center modal
  icon: string;
  route?: string; // optional route to navigate to for this step
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "welcome",
    title: "Welcome to SyncSpace! 👋",
    description:
      "SyncSpace is your AI-powered collaborative project builder. Let's walk through the platform so you can start building amazing projects in minutes.",
    icon: "✨",
    route: "/dashboard",
  },
  {
    id: "overview",
    title: "Overview Dashboard",
    description:
      "This is your command center. See all your stats at a glance — active projects, AI agents, saved prompts, and your recent activity timeline.",
    targetSelector: "sidebar-overview",
    icon: "🗂",
    route: "/dashboard",
  },
  {
    id: "projects",
    title: "Projects Hub",
    description:
      "Create and manage your AI-generated projects here. Choose a framework, provide a prompt, and let AI build your app — from React SPAs to HTML/CSS sites.",
    targetSelector: "sidebar-projects",
    icon: "📁",
    route: "/dashboard/projects",
  },
  {
    id: "prompt-builder",
    title: "Prompt Builder",
    description:
      "Craft, save, and refine AI prompts with our intelligent prompt builder. Build a library of reusable prompts to supercharge your workflow.",
    targetSelector: "sidebar-prompt-builder",
    icon: "💬",
    route: "/dashboard/prompt-builder",
  },
  {
    id: "ai-agents",
    title: "AI Agents",
    description:
      "Set up autonomous AI agents to handle tasks for you — code generation, testing, debugging, and more. Let AI do the heavy lifting.",
    targetSelector: "sidebar-ai-agents",
    icon: "🤖",
    route: "/dashboard/agents",
  },
  {
    id: "api-key-config",
    title: "Configure API Keys",
    description:
      "First, you'll need to add your AI provider keys (like OpenAI, Gemini, or Anthropic) in the Settings page to enable the platform's full potential.",
    targetSelector: "settings-api-keys",
    icon: "🔑",
    route: "/dashboard/settings",
  },
  {
    id: "api-key-selector",
    title: "Model Selector",
    description:
      "Once your keys are added, use this selector to quickly switch between different AI models and providers right here in the sidebar.",
    targetSelector: "sidebar-api-key",
    icon: "🔄",
  },
  {
    id: "debug-console",
    title: "Debug Console",
    description:
      "Inspect AI outputs, track errors, and view detailed logs. The debug console gives you full transparency into every AI interaction.",
    targetSelector: "sidebar-debug",
    icon: "🐛",
    route: "/dashboard/debug",
  },
  {
    id: "deploy",
    title: "Deploy Your Project",
    description:
      "When you're ready, deploy your project to the web with a single click. Get a live URL and share your creation with the world.",
    targetSelector: "sidebar-deploy",
    icon: "🚀",
    route: "/dashboard/deploy",
  },
  {
    id: "settings",
    title: "Settings & Profile",
    description:
      "Manage your account, configure preferences, and customize your workspace experience from the settings panel.",
    targetSelector: "sidebar-settings",
    icon: "⚙️",
    route: "/dashboard/settings",
  },
  {
    id: "finish",
    title: "You're All Set! 🎉",
    description:
      "You now know your way around SyncSpace. Start by creating your first project and let AI bring your ideas to life. You can replay this tour anytime from the help button.",
    icon: "🏁",
  },
];

interface TutorialContextValue {
  isOpen: boolean;
  currentStep: number;
  totalSteps: number;
  step: TutorialStep;
  hasSeenTutorial: boolean;
  startTutorial: () => void;
  closeTutorial: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
  skipTutorial: () => void;
}

const TutorialContext = createContext<TutorialContextValue | null>(null);

export function useTutorial() {
  const ctx = useContext(TutorialContext);
  if (!ctx) throw new Error("useTutorial must be used within TutorialProvider");
  return ctx;
}

export function TutorialProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasSeenTutorial, setHasSeenTutorial] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) === "true";
  });

  const markSeen = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, "true");
    setHasSeenTutorial(true);
  }, []);

  const startTutorial = useCallback(() => {
    setCurrentStep(0);
    setIsOpen(true);
  }, []);

  const closeTutorial = useCallback(() => {
    setIsOpen(false);
    markSeen();
  }, [markSeen]);

  const skipTutorial = useCallback(() => {
    setIsOpen(false);
    markSeen();
  }, [markSeen]);

  const nextStep = useCallback(() => {
    setCurrentStep((prev) => {
      if (prev >= TUTORIAL_STEPS.length - 1) {
        setIsOpen(false);
        markSeen();
        return prev;
      }
      return prev + 1;
    });
  }, [markSeen]);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  }, []);

  const goToStep = useCallback((index: number) => {
    setCurrentStep(Math.max(0, Math.min(index, TUTORIAL_STEPS.length - 1)));
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter") nextStep();
      else if (e.key === "ArrowLeft") prevStep();
      else if (e.key === "Escape") skipTutorial();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, nextStep, prevStep, skipTutorial]);

  return (
    <TutorialContext.Provider
      value={{
        isOpen,
        currentStep,
        totalSteps: TUTORIAL_STEPS.length,
        step: TUTORIAL_STEPS[currentStep],
        hasSeenTutorial,
        startTutorial,
        closeTutorial,
        nextStep,
        prevStep,
        goToStep,
        skipTutorial,
      }}
    >
      {children}
    </TutorialContext.Provider>
  );
}
