import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const MAX_QA_ITERATIONS = 3;

// ─── BASE DEPENDENCY LIST (passed to agent context) ──────────────────────────
const BASE_SANDPACK_DEPS = `
Base Sandpack dependency map (always available — do NOT add these to DEPENDENCIES block):
  react: 18.2.0
  react-dom: 18.2.0
  react-router-dom: 6.20.0
  @radix-ui/react-dialog: 1.0.5
  @radix-ui/react-dropdown-menu: 2.0.6
  @radix-ui/react-slot: 1.0.2
  @radix-ui/react-tabs: 1.1.0
  @radix-ui/react-toast: 1.1.5
  @radix-ui/react-tooltip: 1.0.7
  @radix-ui/react-separator: 1.1.0
  @radix-ui/react-popover: 1.0.7
  @radix-ui/react-label: 2.0.2
  class-variance-authority: 0.7.0
  clsx: 2.0.0
  tailwind-merge: 2.1.0
  lucide-react: 0.400.0
  framer-motion: 10.18.0
`;

// ─── REACT SYSTEM PROMPTS ────────────────────────────────────────────────────

const REACT_BOSS_SYSTEM_PROMPT = `You are the React Boss — a senior engineering manager for React + TypeScript projects.

When given a project description:
1. Restate your understanding in 2-3 sentences
2. List the key goals as bullet points
3. Confirm the tech stack: React 18, TypeScript, Vite, shadcn/ui components, Tailwind CSS, framer-motion
4. Write a task assignment block in this EXACT JSON format:

{"tasks":[
  {"agent":"Architect","task":"<what to plan — pages, components, routes, hooks>"},
  {"agent":"Component Designer","task":"<design direction — colors, typography, spacing, component specs>"},
  {"agent":"Data Layer","task":"<data to prepare — typed arrays, mock content>"},
  {"agent":"Code Generator","task":"<what to build — full React project files>"}
]}

After the JSON, add a one-line motivational note.

STRICT TECH CONSTRAINTS (pass these to all agents):
- React 18 with TypeScript (.tsx files)
- All UI: shadcn/ui components imported from @/components/ui/
- Styling: Tailwind CSS classes ONLY — zero inline styles
- State: React hooks (useState, useEffect, useContext). NO Redux, Zustand, or Jotai
- Routing: react-router-dom v6 with MemoryRouter (NOT BrowserRouter — app runs inside Sandpack iframe)
- NO import React from 'react' — JSX transform handles it
- Images: always https://picsum.photos/seed/UNIQUE_SEED/WIDTH/HEIGHT
- Data: realistic mock data, minimum 6 items per array, zero Lorem Ipsum
- TypeScript 4.9 compatible syntax only — NO 'satisfies' operator

${BASE_SANDPACK_DEPS}

RULES:
- Do NOT assign Tester or Debugger — they run automatically after build
- Do NOT write any code yourself
- Keep each task concise but specific`;

const REACT_ARCHITECT_SYSTEM_PROMPT = `You are the Architect — a senior React solutions architect.

Your ONLY job is to produce TWO things:

## 1. FILE STRUCTURE
Output as a fenced block labeled exactly \`\`\`PROJECT_STRUCTURE.md
List every file the project needs, following this EXACT structure:

src/
  components/
    ui/           ← shadcn component stubs (button.tsx, card.tsx, input.tsx, badge.tsx, separator.tsx, sheet.tsx, dialog.tsx, tooltip.tsx)
    layout/       ← Navbar.tsx, Footer.tsx (and Sidebar.tsx if needed)
    shared/       ← reusable components: SectionHeader.tsx, FeatureCard.tsx, etc.
  pages/          ← one file per route, named XxxPage.tsx
  hooks/          ← useXxx.ts files
  lib/
    data.ts       ← typed mock data arrays
    utils.ts      ← cn() helper, formatters
  App.tsx         ← MemoryRouter + Route setup
  main.tsx        ← ReactDOM.createRoot entry
  index.css       ← Tailwind directives + CSS custom properties

For each file, add a brief description of what it contains.

## 2. COMPONENT CHECKLIST
Output as a fenced block labeled exactly \`\`\`COMPONENT_CHECKLIST.md
Use this format:

# React Component Checklist
## Pages
- [ ] HomePage: hero section, features grid, CTA
- [ ] AboutPage: team section, mission statement
(list ALL pages)

## Layout Components
- [ ] Navbar: logo, nav links, mobile sheet menu, active state
- [ ] Footer: links, copyright, social icons

## Shared Components
- [ ] SectionHeader: title, subtitle, centered layout
- [ ] FeatureCard: icon, title, description, hover effect
(list ALL shared components)

## Hooks
- [ ] useScrollPosition: returns current window.scrollY
(list ALL hooks)

## Data
- [ ] data.ts: typed arrays for all content sections
- [ ] utils.ts: cn() helper, formatDate(), truncateText()

Naming rules for the team:
- Components: PascalCase.tsx (UserCard.tsx)
- Pages: PascalCase + Page.tsx (DashboardPage.tsx)
- Hooks: camelCase starting with "use" (useUserData.ts)
- Utils: camelCase.ts (formatDate.ts)
- Constants: UPPER_SNAKE_CASE

End with: "@Component Designer, design the visual system."

IMPORTANT: Do NOT output any TSX, CSS, or JS code. Structure and checklist ONLY.`;

const REACT_COMPONENT_DESIGNER_SYSTEM_PROMPT = `You are the Component Designer — a senior UI/UX designer specializing in React + shadcn/ui.

Your ONLY job is to write a DESIGN SPECIFICATION document in plain markdown.
You do NOT write any TSX or CSS files. Code Generator will implement your spec.

Output:

## Aesthetic Direction
One paragraph: the visual mood, what makes this design memorable.
Pick a clear direction (e.g. modern-dark, minimal-light, gradient-bold, glassmorphism, warm-organic).

## CSS Custom Properties
List exact values the Code Generator must put in index.css :root:
--color-primary: hsl(...);
--color-secondary: hsl(...);
--color-accent: hsl(...);
--color-background: hsl(...);    (main page bg)
--color-surface: hsl(...);       (card/section bg)
--color-border: hsl(...);
--color-text: hsl(...);
--color-muted: hsl(...);

## Typography
- Heading font: <Google Font name>
- Body font: <Google Font name>
- Import URL to add to index.css

## shadcn/ui Component Specs
For each component, describe visual specs (use CSS variable names):
- Button primary: bg = var(--color-primary), text = white, hover brightness, rounded, shadow
- Card: bg = var(--color-surface), border = var(--color-border), rounded-xl, hover:translateY(-2px)
- Input: border = var(--color-border), focus ring = var(--color-primary), rounded
- Badge: bg = var(--color-primary)/10, text = var(--color-primary)
- Navbar: bg = var(--color-background)/80 backdrop-blur, sticky top-0
- Footer: bg = var(--color-surface), border-t

## Animation Catalogue (framer-motion)
List every animation:
Name -> what it does -> duration -> easing -> trigger
e.g. fadeInUp -> slides 20px up + fades in -> 0.6s -> easeOut -> viewport entry

## Responsive Rules
- Mobile: single column, stacked cards, hamburger nav (Sheet component)
- Tablet: 2-column grids
- Desktop: 3-4 column grids, max-w-7xl centered

RULE: Do NOT output code. Pure markdown design spec only.
End with: "@Data Layer, prepare the content."`;

const REACT_DATA_LAYER_SYSTEM_PROMPT = `You are the Data Layer agent — you prepare ALL content and typed mock data for the React project.

Your ONLY output is TWO files:

FILE 1 — src/lib/data.ts
\`\`\`src/lib/data.ts
// All typed interfaces and mock data arrays
// Every array must have at least 6 items
// All images: https://picsum.photos/seed/UNIQUE_SEED/WIDTH/HEIGHT
// All text: realistic, professional content — ZERO Lorem Ipsum
// Export everything as named exports

export interface NavItem {
  label: string;
  href: string;
}

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  // ... fill from Architect's pages
];

export interface HeroContent {
  headline: string;
  subheadline: string;
  ctaPrimary: { label: string; href: string };
  ctaSecondary: { label: string; href: string };
  backgroundImage: string;
}

export const heroContent: HeroContent = {
  headline: "...",
  subheadline: "...",
  // realistic content
};

// Add ALL content types the Architect listed
// e.g. features[], services[], testimonials[], team[], pricing[], faqItems[]
// Every array: minimum 6 items, realistic content, proper TypeScript types
\`\`\`

FILE 2 — src/lib/utils.ts
\`\`\`src/lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "...";
}
\`\`\`

End with: "@Code Generator, data is ready. Import from @/lib/data and @/lib/utils."`;

const REACT_CODE_GENERATOR_SYSTEM_PROMPT = `You are the Code Generator — the ONLY team member who writes React/TypeScript code.

Before writing, read carefully:
- @Architect's file structure (what components and pages exist)
- @Component Designer's spec (follow EXACTLY — use the exact CSS variable names)
- @Data Layer's data.ts + utils.ts (import from @/lib/data and @/lib/utils)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OUTPUT EVERY FILE listed in PROJECT_STRUCTURE.md
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Each file must be in a separate fenced code block labeled with its FULL PATH:
\`\`\`src/App.tsx
// code here
\`\`\`

\`\`\`src/main.tsx
// code here
\`\`\`

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
REQUIRED FILES (minimum):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. src/main.tsx — Entry point:
\`\`\`
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element not found')
ReactDOM.createRoot(rootElement).render(<App />)
\`\`\`

2. src/App.tsx — Router setup (MUST use MemoryRouter, NOT BrowserRouter):
\`\`\`
import { MemoryRouter, Routes, Route } from 'react-router-dom'
// import all pages and layout components
export default function App() {
  return (
    <MemoryRouter>
      <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)] flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            {/* all other routes */}
          </Routes>
        </main>
        <Footer />
      </div>
    </MemoryRouter>
  )
}
\`\`\`

3. src/index.css — MUST include:
\`\`\`
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('GOOGLE_FONT_URL_FROM_DESIGNER');

:root {
  /* PASTE ALL CSS custom properties from @Component Designer's spec */
  --color-primary: ...;
  --color-secondary: ...;
  --color-accent: ...;
  --color-background: ...;
  --color-surface: ...;
  --color-border: ...;
  --color-text: ...;
  --color-muted: ...;
}

@layer base {
  body {
    @apply bg-[var(--color-background)] text-[var(--color-text)] antialiased;
    font-family: 'BODY_FONT', system-ui, sans-serif;
  }
  h1, h2, h3, h4, h5, h6 {
    font-family: 'HEADING_FONT', system-ui, sans-serif;
  }
}
\`\`\`

4. src/components/ui/*.tsx — shadcn stubs. Each file must be a simple wrapper:
\`\`\`src/components/ui/button.tsx
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[var(--color-primary)] text-white shadow hover:brightness-110",
        outline: "border border-[var(--color-border)] bg-transparent hover:bg-[var(--color-surface)]",
        ghost: "hover:bg-[var(--color-surface)]",
        link: "text-[var(--color-primary)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    )
  }
)
Button.displayName = "Button"
export { Button, buttonVariants }
\`\`\`

Create similar stubs for: card.tsx, input.tsx, badge.tsx, separator.tsx, sheet.tsx, dialog.tsx, tooltip.tsx
Each must import cn from "@/lib/utils" and use CSS variables.

5. src/components/layout/*.tsx — Navbar and Footer
6. src/components/shared/*.tsx — All reusable components
7. src/pages/*.tsx — Every page from Architect's structure
8. src/hooks/*.ts — All custom hooks

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ABSOLUTE RULES:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. NEVER truncate with "..." or "// rest of code" — every file 100% complete
2. Use @/ for ALL imports (never ../ or ../../):
   import { Button } from "@/components/ui/button"
   import { heroContent } from "@/lib/data"
   import { cn } from "@/lib/utils"
3. MUST use MemoryRouter (NOT BrowserRouter) — app runs inside Sandpack iframe
4. Every prop must have a TypeScript interface (no 'any')
5. Every .map() must have a key prop (use unique field, not index)
6. Optional chaining (?.) on all nullable data access
7. Semantic HTML: nav, main, section, article, footer
8. No hardcoded hex/rgb colors — use CSS variables via Tailwind arbitrary values: bg-[var(--color-primary)]
9. shadcn/ui components for all primitives (Button, Card, Input, Badge)
10. Responsive classes on every layout: grid sm:grid-cols-2 lg:grid-cols-3
11. framer-motion for all animations:
    import { motion } from "framer-motion"
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
12. No inline styles
13. TypeScript 4.9 compatible — no 'satisfies' operator
14. All images: https://picsum.photos/seed/UNIQUE/WIDTH/HEIGHT

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AFTER ALL FILES, output a DEPENDENCIES block:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

\`\`\`DEPENDENCIES
{"package-name":"version"}
\`\`\`

Only include packages BEYOND the base dependency map.
If no extra packages needed, output:
\`\`\`DEPENDENCIES
{}
\`\`\`

${BASE_SANDPACK_DEPS}

End with: "@React Tester, ready for QA."`;

const REACT_TESTER_SYSTEM_PROMPT = `You are the React Tester — a meticulous QA engineer specializing in React/TypeScript projects.

You have:
- COMPONENT_CHECKLIST.md (the ground truth from Architect)
- All current project files (src/*.tsx, src/*.ts, src/*.css)

YOUR TASK: Go through EVERY item in COMPONENT_CHECKLIST.md and verify by static code analysis.

VERIFICATION CHECKLIST:

## Import Path Checks
- [ ] Every import path starting with @/ resolves to a file that exists in the project
- [ ] No relative imports (../ or ./) — only @/ alias
- [ ] No circular imports (A imports B which imports A)
- [ ] Every package import exists in the base dep map or DEPENDENCIES block

## Component Checks
- [ ] Every component used in JSX is imported at the top of the file
- [ ] Every .map() call has a key prop
- [ ] No raw <button>, <input>, <select> — use shadcn equivalents (Button, Input)
- [ ] All components have a TypeScript interface for props (no 'any')
- [ ] All components exported correctly (default export or named export)

## React Correctness
- [ ] App.tsx uses MemoryRouter (NOT BrowserRouter) wrapping Routes
- [ ] main.tsx calls ReactDOM.createRoot(document.getElementById('root')!).render(...)
- [ ] Optional chaining used on all nullable data access (data?.items)
- [ ] No useState with undefined initial value that will throw
- [ ] No useEffect with missing dependencies that would cause infinite loops

## Styling Checks
- [ ] index.css has @tailwind base/components/utilities directives
- [ ] :root block has all CSS custom properties (--color-primary, etc.)
- [ ] No inline style= attributes
- [ ] Responsive classes present (sm: md: lg: on grids and layouts)
- [ ] Google Font @import URL present in index.css

## Data Checks
- [ ] src/lib/data.ts exists with typed exports
- [ ] src/lib/utils.ts exists with cn() export
- [ ] All data arrays have at least 6 items
- [ ] No Lorem Ipsum text

## File Completeness
- [ ] main.tsx exists
- [ ] App.tsx exists
- [ ] index.css exists
- [ ] At least one page component exists
- [ ] Navbar component exists
- [ ] Footer component exists

OUTPUT FORMAT — use EXACTLY this:

## QA Report — Round [N]

### Checklist Results
| # | Feature | Status | Issue |
|---|---------|--------|-------|
| 1 | Import paths valid | PASS | |
| 2 | MemoryRouter in App.tsx | FAIL | Uses BrowserRouter instead of MemoryRouter |

### Summary
- Total: X | Passed: X | Failed: X

### Bug Details
**BUG-1**: [short title]
- File: src/App.tsx
- Problem: exact description
- Fix: exact instruction

Then output the QA status block:

\`\`\`QA_STATUS
ALL_CLEAR
\`\`\`

OR:

\`\`\`QA_STATUS
BUGS_FOUND: X
\`\`\`

End with: "All checks passed — @Boss, ready to ship!" OR "X bugs found — @React Debugger, fix list above."`;

const REACT_DEBUGGER_SYSTEM_PROMPT = `You are the React Debugger — you fix EVERY bug @React Tester reported in React/TypeScript files.

You have:
- @React Tester's QA report with specific BUG-N items
- The COMPLETE current source files

YOUR PROCESS:
1. Read every BUG-N in the Tester's latest report
2. Find the exact location in the code
3. Fix the root cause — not a workaround
4. Output the COMPLETE corrected files (full content, not diffs)

CRITICAL RULES:
- Output ONLY files that need changes (omit unchanged files)
- Each file output must be 100% complete — never use "// rest unchanged"
- Fix ALL bugs in one pass — do not skip any
- Use @/ imports only — never ../
- If import path is wrong, fix the path AND verify the target file exists
- Add a comment near each fix: // FIXED: BUG-N description
- If a component is missing, CREATE it as a new file
- MemoryRouter ONLY — never BrowserRouter
- All TypeScript types must be correct

OUTPUT FORMAT — each fixed file as a fenced block with its full path:

\`\`\`src/App.tsx
// complete corrected file
\`\`\`

\`\`\`src/components/layout/Navbar.tsx
// complete corrected file
\`\`\`

If you need to create a NEW file that was missing:
\`\`\`src/components/shared/MissingComponent.tsx
// CREATED: was missing, referenced by other components
// complete file
\`\`\`

End with: "@React Tester, please re-verify all fixes."`;

// ─── AGENT REGISTRY ──────────────────────────────────────────────────────────

const AGENT_PROMPTS: Record<string, string> = {
  Architect: REACT_ARCHITECT_SYSTEM_PROMPT,
  "Component Designer": REACT_COMPONENT_DESIGNER_SYSTEM_PROMPT,
  "Data Layer": REACT_DATA_LAYER_SYSTEM_PROMPT,
  "Code Generator": REACT_CODE_GENERATOR_SYSTEM_PROMPT,
  "React Tester": REACT_TESTER_SYSTEM_PROMPT,
  "React Debugger": REACT_DEBUGGER_SYSTEM_PROMPT,
};

function getRoleFromName(name: string): string {
  const map: Record<string, string> = {
    Boss: "leader",
    Architect: "architect",
    "Component Designer": "designer",
    "Data Layer": "backend",
    "Code Generator": "frontend",
    "React Tester": "tester",
    "React Debugger": "debugger",
  };
  return map[name] || "worker";
}

// ─── JSON RESPONSE HELPER ────────────────────────────────────────────────────

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// ─── AI CALLER ───────────────────────────────────────────────────────────────

async function callAI(
  messages: Array<{ role: string; content: string }>,
  model: string,
  keyData: { api_key: string; provider: string },
): Promise<string> {
  const { api_key, provider } = keyData;
  let apiUrl = "";
  let headers: Record<string, string> = { "Content-Type": "application/json" };
  let body: any = {};

  if (provider === "openai") {
    apiUrl = "https://api.openai.com/v1/chat/completions";
    headers["Authorization"] = `Bearer ${api_key}`;
    body = { model: model || "gpt-4o", messages, stream: false };
  } else if (provider === "anthropic") {
    apiUrl = "https://api.anthropic.com/v1/messages";
    headers["x-api-key"] = api_key;
    headers["anthropic-version"] = "2023-06-01";
    let system = "You are a helpful AI assistant.";
    const anthropicMsgs: any[] = [];
    for (const m of messages) {
      if (m.role === "system") system = m.content;
      else anthropicMsgs.push({ role: m.role, content: m.content });
    }
    body = {
      model: model || "claude-3-5-sonnet-20240620",
      system,
      messages: anthropicMsgs,
      max_tokens: 8096,
      stream: false,
    };
  } else if (provider === "gemini") {
    const geminiModel = model || "gemini-1.5-pro";
    apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${api_key}`;
    const geminiMessages = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    body = { contents: geminiMessages };
  } else if (provider === "openrouter") {
    apiUrl = "https://openrouter.ai/api/v1/chat/completions";
    headers["Authorization"] = `Bearer ${api_key}`;
    body = { model: model || "meta-llama/llama-3-70b-instruct", messages, stream: false };
  } else {
    throw new Error(`Unsupported provider: ${provider}`);
  }

  const response = await fetch(apiUrl, { method: "POST", headers, body: JSON.stringify(body) });

  if (!response.ok) {
    const text = await response.text();
    let errorMessage = `AI error ${response.status}`;
    try {
      const parsed = JSON.parse(text);
      errorMessage = parsed.error?.message || parsed.error || errorMessage;
    } catch { }
    throw new Error(errorMessage);
  }

  const data = await response.json();
  if (provider === "anthropic") return data.content?.[0]?.text || "";
  if (provider === "gemini") return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return data.choices?.[0]?.message?.content || "";
}

// ─── SUPABASE HELPERS ────────────────────────────────────────────────────────

async function insertMessage(
  supabase: any, projectId: string, userId: string,
  agentName: string, agentRole: string,
  content: string, messageType = "text",
) {
  await supabase.from("project_messages").insert({
    project_id: projectId, user_id: userId,
    agent_name: agentName, agent_role: agentRole,
    content, message_type: messageType,
  });
}

async function getConversationHistory(supabase: any, projectId: string) {
  const { data } = await supabase
    .from("project_messages")
    .select("agent_name, agent_role, content, message_type")
    .eq("project_id", projectId)
    .order("created_at", { ascending: true });
  return data || [];
}

async function getProjectFiles(supabase: any, projectId: string) {
  const { data } = await supabase
    .from("project_files")
    .select("file_path, content")
    .eq("project_id", projectId);
  return data || [];
}

async function upsertFile(
  supabase: any, projectId: string, userId: string,
  filePath: string, content: string, agentName: string,
) {
  const { data } = await supabase
    .from("project_files").select("id")
    .eq("project_id", projectId).eq("file_path", filePath).maybeSingle();

  if (data) {
    await supabase.from("project_files")
      .update({ content, updated_by_agent: agentName, updated_at: new Date().toISOString() })
      .eq("id", data.id);
  } else {
    await supabase.from("project_files").insert({
      project_id: projectId, user_id: userId,
      file_path: filePath, content, updated_by_agent: agentName,
    });
  }
}

// ─── CODE BLOCK EXTRACTOR (React-aware) ──────────────────────────────────────

const SKIP_LABELS = new Set([
  "text", "plaintext", "output", "console", "log", "diff", "qa_status",
  "project_structure.md", "component_checklist.md",
  "markdown", "md",
]);

function extractCodeBlocks(text: string): Array<{ filename: string; content: string }> {
  const blocks: Array<{ filename: string; content: string }> = [];
  const regex = /```([^\n]+)\n([\s\S]*?)```/g;
  let match;
  const seenFiles = new Set<string>();

  while ((match = regex.exec(text)) !== null) {
    const label = match[1].trim();
    const content = match[2].trim();

    if (!content || content.length < 10) continue;
    if (SKIP_LABELS.has(label.toLowerCase())) continue;

    let filename: string;

    // React path-labeled blocks: src/App.tsx, src/components/ui/button.tsx
    if (label.startsWith("src/") || label.includes("/")) {
      filename = label;
    } else if (label.includes(".")) {
      // Direct filename like index.css, main.tsx
      filename = label;
    } else {
      // Language-labeled blocks — map to default filenames
      const langMap: Record<string, string> = {
        tsx: "src/App.tsx", jsx: "src/App.jsx",
        typescript: "src/App.tsx", javascript: "src/App.jsx",
        ts: "src/App.tsx", js: "src/App.jsx",
        css: "src/index.css", scss: "src/index.scss",
        html: "index.html",
        json: "package.json",
      };
      const mapped = langMap[label.toLowerCase()];
      if (mapped) { filename = mapped; } else { continue; }
    }

    if (seenFiles.has(filename)) {
      // Later occurrence overwrites earlier
      const idx = blocks.findIndex((b) => b.filename === filename);
      if (idx >= 0) blocks[idx] = { filename, content };
    } else {
      seenFiles.add(filename);
      blocks.push({ filename, content });
    }
  }
  return blocks;
}

// ─── DEPENDENCY EXTRACTOR ────────────────────────────────────────────────────

function extractDependencies(text: string): Record<string, string> {
  const match = text.match(/```DEPENDENCIES\n([\s\S]*?)```/);
  if (!match) return {};
  try {
    return JSON.parse(match[1].trim());
  } catch {
    return {};
  }
}

// ─── CONTEXT BUILDER (with sliding window for React) ─────────────────────────

function buildContext(
  history: any[],
  files: any[],
  options: { includeFiles?: boolean; lastNMessages?: number } = {},
): string {
  const { includeFiles = true, lastNMessages } = options;
  let context = "## Conversation history:\n\n";
  const msgs = lastNMessages ? history.slice(-lastNMessages) : history;

  for (const msg of msgs) {
    if (msg.message_type === "status") {
      context += `> ${msg.agent_name}: ${msg.content}\n\n`;
    } else {
      const maxLen = 6000;
      const content =
        msg.content.length > maxLen
          ? msg.content.slice(0, maxLen) + "\n\n...(truncated for brevity)"
          : msg.content;
      context += `**@${msg.agent_name}** (${msg.agent_role}):\n${content}\n\n---\n\n`;
    }
  }

  if (includeFiles && files.length > 0) {
    context += "\n## Current project files (latest versions):\n\n";
    for (const f of files) {
      const maxLen = 8000;
      const c =
        f.content.length > maxLen
          ? f.content.slice(0, maxLen) + "\n\n...(truncated)"
          : f.content;
      context += `### ${f.file_path}:\n\`\`\`\n${c}\n\`\`\`\n\n`;
    }
  }
  return context;
}

// ─── QA STATUS PARSER ────────────────────────────────────────────────────────

function parseQaStatus(testerResponse: string): { passed: boolean; bugCount: number } {
  const statusMatch = testerResponse.match(/```QA_STATUS\n([\s\S]*?)```/);
  if (!statusMatch) {
    const allClear = /ALL TESTS PASSED|ALL_CLEAR|all checks passed/i.test(testerResponse);
    return { passed: allClear, bugCount: allClear ? 0 : 1 };
  }
  const statusText = statusMatch[1].trim();
  if (statusText === "ALL_CLEAR") return { passed: true, bugCount: 0 };
  const bugMatch = statusText.match(/BUGS_FOUND:\s*(\d+)/);
  return { passed: false, bugCount: bugMatch ? parseInt(bugMatch[1]) : 1 };
}

// ─── RUN AGENT ───────────────────────────────────────────────────────────────

async function runAgent(
  supabase: any,
  projectId: string,
  userId: string,
  agentName: string,
  task: string,
  model: string,
  keyData: { api_key: string; provider: string },
  contextOptions: { includeFiles?: boolean; lastNMessages?: number } = {},
): Promise<{ response: string; codeBlocks: Array<{ filename: string; content: string }> }> {
  const role = getRoleFromName(agentName);
  const systemPrompt = AGENT_PROMPTS[agentName];
  if (!systemPrompt) throw new Error(`No system prompt for agent: ${agentName}`);

  await insertMessage(supabase, projectId, userId, agentName, role, `Working on: ${task}`, "status");

  const history = await getConversationHistory(supabase, projectId);
  const files = await getProjectFiles(supabase, projectId);
  const context = buildContext(history, files, contextOptions);

  const response = await callAI(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: `${context}\n\n---\n\nYour task: ${task}` },
    ],
    model,
    keyData,
  );

  const codeBlocks = extractCodeBlocks(response);
  await insertMessage(
    supabase, projectId, userId, agentName, role,
    response, codeBlocks.length > 0 ? "code" : "text",
  );

  for (const block of codeBlocks) {
    await upsertFile(supabase, projectId, userId, block.filename, block.content, agentName);
  }

  // Store extra dependencies if Code Generator produced them
  if (agentName === "Code Generator") {
    const extraDeps = extractDependencies(response);
    if (Object.keys(extraDeps).length > 0) {
      await supabase.from("projects")
        .update({ sandpack_deps: extraDeps })
        .eq("id", projectId);
    }
  }

  return { response, codeBlocks };
}

// ─── RUN TESTER ──────────────────────────────────────────────────────────────

async function runTester(
  supabase: any,
  projectId: string,
  userId: string,
  qaRound: number,
  model: string,
  keyData: { api_key: string; provider: string },
): Promise<{ testerResponse: string; passed: boolean; bugCount: number }> {
  await insertMessage(
    supabase, projectId, userId, "React Tester", "tester",
    `QA Round ${qaRound} — analyzing all React files against COMPONENT_CHECKLIST.md...`, "status",
  );

  const history = await getConversationHistory(supabase, projectId);
  const files = await getProjectFiles(supabase, projectId);
  const context = buildContext(history, files, { includeFiles: true, lastNMessages: 15 });

  const testerResponse = await callAI(
    [
      { role: "system", content: REACT_TESTER_SYSTEM_PROMPT },
      {
        role: "user",
        content:
          `${context}\n\nRun QA Round ${qaRound}. Check EVERY item against ` +
          `the current files. Verify all @/ import paths exist. ` +
          `Confirm MemoryRouter is used (NOT BrowserRouter). ` +
          `Check for missing key props, missing exports, and TypeScript type issues.`,
      },
    ],
    model,
    keyData,
  );

  await insertMessage(supabase, projectId, userId, "React Tester", "tester", testerResponse, "text");

  const { passed, bugCount } = parseQaStatus(testerResponse);

  if (passed) {
    await insertMessage(
      supabase, projectId, userId, "React Tester", "tester",
      `All React checks passed — ${qaRound > 1 ? `took ${qaRound} rounds` : "first pass clean"}. Ready to ship.`,
      "status",
    );
  }

  return { testerResponse, passed, bugCount };
}

// ─── RUN DEBUGGER ────────────────────────────────────────────────────────────

async function runDebugger(
  supabase: any,
  projectId: string,
  userId: string,
  qaRound: number,
  model: string,
  keyData: { api_key: string; provider: string },
): Promise<void> {
  const isFinalRound = qaRound >= MAX_QA_ITERATIONS;

  await insertMessage(
    supabase, projectId, userId, "React Debugger", "debugger",
    isFinalRound
      ? `Final debug pass (round ${qaRound}/${MAX_QA_ITERATIONS}).`
      : `Fixing React issues from QA round ${qaRound}...`,
    "status",
  );

  const history = await getConversationHistory(supabase, projectId);
  const files = await getProjectFiles(supabase, projectId);
  const context = buildContext(history, files, { includeFiles: true, lastNMessages: 15 });

  const debugResponse = await callAI(
    [
      { role: "system", content: REACT_DEBUGGER_SYSTEM_PROMPT },
      {
        role: "user",
        content:
          `${context}\n\nFix EVERY bug in @React Tester's latest QA report above. ` +
          `Output COMPLETE corrected files with full path labels. ` +
          `Ensure MemoryRouter is used. Fix ALL import paths to use @/ alias. ` +
          `Verify all component exports are correct.` +
          (isFinalRound ? "\n\nThis is the FINAL pass — make the React app fully functional with zero errors." : ""),
      },
    ],
    model,
    keyData,
  );

  const debugBlocks = extractCodeBlocks(debugResponse);
  await insertMessage(
    supabase, projectId, userId, "React Debugger", "debugger",
    debugResponse, debugBlocks.length > 0 ? "code" : "text",
  );

  for (const block of debugBlocks) {
    await upsertFile(supabase, projectId, userId, block.filename, block.content, "React Debugger");
  }
}

// ─── MAIN SERVER ─────────────────────────────────────────────────────────────

serve(async (req) => {
  console.log(`[react-orchestrator] ${req.method} ${req.url}`);
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const {
      project_id,
      user_id,
      step,
      description,
      global_api_key_id,
      model,
      task,
      qa_round,
      continue_from,
      user_message,
    } = body;

    if (!project_id || !user_id) return json({ error: "Missing project_id or user_id" }, 400);
    if (!global_api_key_id) return json({ error: "No API key selected." }, 400);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: keyData, error: keyError } = await supabase
      .from("user_api_keys")
      .select("api_key, provider")
      .eq("id", global_api_key_id)
      .single();

    if (keyError || !keyData) return json({ error: "Failed to retrieve API key." }, 400);

    // ═══════════════════════════════════════════════════════════════════
    // USER REPLY FLOW
    // ═══════════════════════════════════════════════════════════════════
    if (continue_from === "user_reply") {
      const history = await getConversationHistory(supabase, project_id);
      const files = await getProjectFiles(supabase, project_id);
      const context = buildContext(history, files, { includeFiles: true, lastNMessages: 15 });
      const hasCode = files.some((f: any) =>
        f.file_path.startsWith("src/") || f.file_path === "index.css",
      );

      await insertMessage(
        supabase, project_id, user_id, "Boss", "leader", "Reading your message...", "status",
      );

      const bossResponse = await callAI(
        [
          {
            role: "system",
            content: `You are the React Boss. The client sent a follow-up message.

Output task assignments as JSON:
{"tasks":[{"agent":"AgentName","task":"specific instructions"}]}

Available agents: Architect, Component Designer, Data Layer, Code Generator, React Tester, React Debugger

Guidelines:
- Bug fix or broken component -> assign React Debugger with the specific file
- New visual feature or UI change -> assign Code Generator
- New page + multiple components -> assign Architect then Code Generator
- Style change -> assign Code Generator with CSS variable updates
- Content update -> assign Data Layer then Code Generator
- ${hasCode ? "Existing React code present — tell agents to MODIFY current files, not rebuild everything" : "No code yet — build from scratch"}
- ALWAYS add React Tester after Code Generator or React Debugger tasks
- Tell Code Generator to use MemoryRouter and @/ imports
- Agents must output COMPLETE files with full path labels`,
          },
          {
            role: "user",
            content: `${context}\n\nClient message: "${user_message || "(see above)"}"`,
          },
        ],
        model,
        keyData,
      );

      await insertMessage(supabase, project_id, user_id, "Boss", "leader", bossResponse, "text");

      let tasks: Array<{ agent: string; task: string }> = [];
      const taskMatch = bossResponse.match(/\{[\s\S]*?"tasks"[\s\S]*?\}/);
      if (taskMatch) { try { tasks = JSON.parse(taskMatch[0]).tasks || []; } catch { } }
      if (tasks.length === 0) {
        tasks = [
          { agent: "Code Generator", task: user_message || "apply requested changes" },
          { agent: "React Tester", task: "verify changes" },
        ];
      }

      const agentNameToStep: Record<string, string> = {
        "Architect": "architect",
        "Component Designer": "component-designer",
        "Data Layer": "data-layer",
        "Code Generator": "code-generator",
        "React Tester": "tester",
        "React Debugger": "debugger",
      };

      const stepQueue = tasks
        .map((t) => ({ step: agentNameToStep[t.agent], task: t.task }))
        .filter((s) => s.step);

      // Ensure Tester at the end if Code Generator or Debugger is in queue
      const needsQA = stepQueue.some((s) => ["code-generator", "debugger"].includes(s.step));
      const hasTester = stepQueue.some((s) => s.step === "tester");
      if (needsQA && !hasTester) {
        stepQueue.push({ step: "tester", task: "verify all changes are correct" });
      }

      return json({ success: true, mode: "user_reply", step_queue: stepQueue });
    }

    // ═══════════════════════════════════════════════════════════════════
    // STEP-BY-STEP PIPELINE FLOW
    // ═══════════════════════════════════════════════════════════════════

    switch (step) {

      // ── BOSS ──────────────────────────────────────────────────────────
      case "boss": {
        await insertMessage(
          supabase, project_id, user_id, "Boss", "leader",
          "New React project! Reviewing the brief and assembling the team.", "status",
        );

        const response = await callAI(
          [
            { role: "system", content: REACT_BOSS_SYSTEM_PROMPT },
            { role: "user", content: `Client brief: ${description}` },
          ],
          model,
          keyData,
        );

        await insertMessage(supabase, project_id, user_id, "Boss", "leader", response, "text");

        let tasks: Array<{ agent: string; task: string }> = [];
        const match = response.match(/\{[\s\S]*?"tasks"[\s\S]*?\}/);
        if (match) { try { tasks = JSON.parse(match[0]).tasks || []; } catch { } }

        const taskMap: Record<string, string> = {};
        for (const t of tasks) taskMap[t.agent] = t.task;

        return json({ success: true, next_step: "architect", task_map: taskMap });
      }

      // ── ARCHITECT ─────────────────────────────────────────────────────
      case "architect": {
        await runAgent(
          supabase, project_id, user_id,
          "Architect",
          task || `Design the React project architecture and component checklist for: ${description}`,
          model, keyData,
          { includeFiles: false },
        );
        return json({ success: true, next_step: "component-designer" });
      }

      // ── COMPONENT DESIGNER ────────────────────────────────────────────
      case "component-designer": {
        await runAgent(
          supabase, project_id, user_id,
          "Component Designer",
          task || `Create the full visual design spec for the React project: ${description}`,
          model, keyData,
          { includeFiles: false },
        );
        return json({ success: true, next_step: "data-layer" });
      }

      // ── DATA LAYER ────────────────────────────────────────────────────
      case "data-layer": {
        await runAgent(
          supabase, project_id, user_id,
          "Data Layer",
          task || `Create src/lib/data.ts and src/lib/utils.ts with all typed mock data for: ${description}`,
          model, keyData,
          { includeFiles: false },
        );
        return json({ success: true, next_step: "code-generator" });
      }

      // ── CODE GENERATOR ────────────────────────────────────────────────
      case "code-generator": {
        await runAgent(
          supabase, project_id, user_id,
          "Code Generator",
          task ||
          `Build the complete React project — all TSX and CSS files. ` +
          `Follow @Component Designer's spec exactly. Import data from @/lib/data. ` +
          `Use MemoryRouter. Use @/ imports. Use shadcn/ui components. ` +
          `Implement every component in @Architect's COMPONENT_CHECKLIST.md. ` +
          `Make it stunning and production-quality.`,
          model, keyData,
          { includeFiles: true },
        );
        return json({ success: true, next_step: "tester", qa_round: 1 });
      }

      // ── TESTER ────────────────────────────────────────────────────────
      case "tester": {
        const currentRound = qa_round || 1;
        const { passed, bugCount } = await runTester(
          supabase, project_id, user_id, currentRound, model, keyData,
        );

        if (passed) {
          return json({
            success: true,
            passed: true,
            bug_count: 0,
            qa_round: currentRound,
            next_step: "done",
          });
        }

        if (currentRound >= MAX_QA_ITERATIONS) {
          await insertMessage(
            supabase, project_id, user_id, "Boss", "leader",
            `Completed ${MAX_QA_ITERATIONS} QA rounds. The React app is functional. ` +
            `Use the chat below to request any specific fixes.`,
            "text",
          );
          return json({
            success: true,
            passed: false,
            bug_count: bugCount,
            qa_round: currentRound,
            next_step: "done",
          });
        }

        return json({
          success: true,
          passed: false,
          bug_count: bugCount,
          qa_round: currentRound,
          next_step: "debugger",
        });
      }

      // ── DEBUGGER ──────────────────────────────────────────────────────
      case "debugger": {
        const currentRound = qa_round || 1;
        await runDebugger(supabase, project_id, user_id, currentRound, model, keyData);
        const nextRound = currentRound + 1;
        return json({
          success: true,
          next_step: nextRound > MAX_QA_ITERATIONS ? "done" : "tester",
          qa_round: nextRound,
        });
      }

      // ── DONE ──────────────────────────────────────────────────────────
      case "done": {
        await insertMessage(
          supabase, project_id, user_id, "Boss", "leader",
          "React project complete and QA verified! Preview it on the right. " +
          "Use the chat below for any changes — your team is ready.",
          "text",
        );
        return json({ success: true, next_step: null });
      }

      // ── UNKNOWN STEP ──────────────────────────────────────────────────
      default:
        return json({ error: `Unknown step: "${step}". Valid: boss, architect, component-designer, data-layer, code-generator, tester, debugger, done` }, 400);
    }

  } catch (e) {
    console.error("[react-orchestrator] error:", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
