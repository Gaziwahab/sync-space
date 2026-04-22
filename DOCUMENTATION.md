# 🚀 SyncSpace — Complete Project Documentation

> **SyncSpace** is an AI-powered browser IDE that turns natural language prompts into fully working websites and React applications with real-time editing and live preview — all inside the browser.

---

## 📋 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Dependencies](#2-tech-stack--dependencies)
3. [Project Structure](#3-project-structure)
4. [Application Entry Points](#4-application-entry-points)
5. [Routing Architecture](#5-routing-architecture)
6. [Pages & Features](#6-pages--features)
7. [Components](#7-components)
8. [Context Providers](#8-context-providers)
9. [Custom Hooks](#9-custom-hooks)
10. [AI Agent System](#10-ai-agent-system)
11. [Supabase Edge Functions](#11-supabase-edge-functions)
12. [Database Schema](#12-database-schema)
13. [Workspace Modes](#13-workspace-modes)
14. [Authentication System](#14-authentication-system)
15. [Build Pipeline (HTML/CSS/JS)](#15-build-pipeline-htmlcssjs)
16. [Build Pipeline (React)](#16-build-pipeline-react)
17. [API Key & Model Management](#17-api-key--model-management)
18. [Tutorial System](#18-tutorial-system)
19. [Debug Console](#19-debug-console)
20. [Deploy System](#20-deploy-system)
21. [Data Flow Diagrams](#21-data-flow-diagrams)
22. [Environment Variables](#22-environment-variables)
23. [Development Scripts](#23-development-scripts)
24. [Future Roadmap](#24-future-roadmap)

---

## 1. Project Overview

SyncSpace is an **AI-driven development environment** that combines:

| Pillar | Tool |
|---|---|
| AI Code Generation | OpenAI / Anthropic / Gemini / OpenRouter |
| Code Editor | Monaco Editor (`@monaco-editor/react`) |
| Live Preview (HTML) | iframe-based renderer |
| Live Preview (React) | CodeSandbox Sandpack (`@codesandbox/sandpack-react`) |
| Backend & Auth | Supabase (PostgreSQL + Edge Functions + Realtime) |
| Frontend Framework | React 18 + Vite + TypeScript |
| UI Components | shadcn/ui (Radix UI primitives) + Tailwind CSS |

### Core Workflow

```
User Prompt
    ↓
AI Agent Orchestrator (Boss → Planner → Designer → Backend Dev → Frontend Dev)
    ↓
Generate structured files (HTML/CSS/JS or React components)
    ↓
Store files in Supabase DB (project_files table)
    ↓
Display in Monaco Editor (real-time via Supabase Realtime)
    ↓
Render in Preview (iframe or Sandpack)
    ↓
QA Loop: Tester ⟷ Debugger (up to 4 rounds)
    ↓
User edits → AI updates via follow-up messages
```

---

## 2. Tech Stack & Dependencies

### Core Runtime

| Package | Version | Purpose |
|---|---|---|
| `react` | ^18.3.1 | UI framework |
| `react-dom` | ^18.3.1 | DOM rendering |
| `react-router-dom` | ^6.30.1 | Client-side routing |
| `typescript` | ^5.8.3 | Type safety |
| `vite` | ^5.4.19 | Build tool & dev server |

### AI & Editor

| Package | Version | Purpose |
|---|---|---|
| `@monaco-editor/react` | ^4.7.0 | VS Code-like code editor |
| `@codesandbox/sandpack-react` | ^2.20.0 | React live preview & bundler |

### Backend & Data

| Package | Version | Purpose |
|---|---|---|
| `@supabase/supabase-js` | ^2.98.0 | Supabase client (auth, DB, storage) |
| `@tanstack/react-query` | ^5.83.0 | Server state management & caching |

### UI & Animation

| Package | Version | Purpose |
|---|---|---|
| `framer-motion` | ^12.34.3 | Animations & transitions |
| `lucide-react` | ^0.462.0 | Icon library |
| `tailwindcss` | ^3.4.17 | Utility CSS framework |
| `react-resizable-panels` | ^2.1.9 | Draggable panel layout |
| `sonner` | ^1.7.4 | Toast notifications |
| `zod` | ^3.25.76 | Schema validation |
| `react-hook-form` | ^7.61.1 | Form management |
| `date-fns` | ^3.6.0 | Date formatting |

### Dev Tools

| Package | Purpose |
|---|---|
| `vitest` | Unit testing |
| `@testing-library/react` | Component testing |
| `eslint` | Linting |

---

## 3. Project Structure

```
sync-space-main/
├── index.html                    # Vite entry HTML
├── package.json                  # Dependencies & scripts
├── vite.config.ts                # Vite configuration
├── tailwind.config.ts            # Tailwind + custom design tokens
├── tsconfig.json                 # TypeScript config
├── vercel.json                   # Vercel deployment config (SPA redirects)
├── components.json               # shadcn/ui config
│
├── public/
│   └── logo.png                  # SyncSpace brand logo
│
├── src/
│   ├── main.tsx                  # React app bootstrap
│   ├── App.tsx                   # Root router & global providers
│   ├── App.css                   # Global animation classes
│   ├── index.css                 # Design system tokens & base styles
│   │
│   ├── pages/
│   │   ├── Index.tsx             # Landing page
│   │   ├── Login.tsx             # Auth: email/Google login
│   │   ├── Signup.tsx            # Auth: email/Google signup
│   │   ├── ForgotPassword.tsx    # Auth: password reset request
│   │   ├── ResetPassword.tsx     # Auth: password reset confirm
│   │   ├── Dashboard.tsx         # Protected layout shell
│   │   ├── NotFound.tsx          # 404 page
│   │   └── dashboard/
│   │       ├── Overview.tsx          # Stats & activity feed
│   │       ├── Projects.tsx          # Project CRUD management
│   │       ├── ProjectWorkspace.tsx  # HTML/CSS/JS workspace (IDE)
│   │       ├── ReactWorkspace.tsx    # React workspace (Sandpack)
│   │       ├── PromptBuilder.tsx     # AI prompt design & testing
│   │       ├── AIAgents.tsx          # Agent CRUD management
│   │       ├── DebugConsole.tsx      # Live logs & network inspector
│   │       ├── DeployPage.tsx        # Project deployment UI
│   │       └── SettingsPage.tsx      # Profile, API keys, usage stats
│   │
│   ├── components/
│   │   ├── NavLink.tsx               # Styled navigation link
│   │   ├── ThemeToggle.tsx           # Dark/light mode toggle button
│   │   ├── landing/                  # Landing page components
│   │   │   ├── Navbar.tsx
│   │   │   ├── HeroSection.tsx
│   │   │   ├── FeatureShowcase.tsx
│   │   │   ├── AgentFlowVisual.tsx
│   │   │   ├── TrustBadges.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── CustomCursor.tsx
│   │   ├── dashboard/
│   │   │   ├── AppSidebar.tsx        # Main navigation sidebar
│   │   │   ├── ProfileDropdown.tsx   # User avatar & menu
│   │   │   ├── agents/
│   │   │   │   ├── AgentCard.tsx         # Agent display card
│   │   │   │   ├── AgentChatPanel.tsx    # Direct agent chat slide-in
│   │   │   │   └── AgentFormDialog.tsx   # Create/edit agent dialog
│   │   │   ├── prompt/
│   │   │   │   ├── PromptControls.tsx    # Save prompt dialog
│   │   │   │   ├── PromptTestPanel.tsx   # Chat test output panel
│   │   │   │   └── PromptVersionsPanel.tsx # Version history panel
│   │   │   ├── workspace/            # HTML/CSS/JS workspace panels
│   │   │   │   ├── CodeEditor.tsx        # Monaco editor + file tree
│   │   │   │   ├── LivePreview.tsx       # iframe HTML renderer
│   │   │   │   ├── GroupChat.tsx         # Agent chat panel
│   │   │   │   ├── TeamOverview.tsx      # Agent team status view
│   │   │   │   ├── VersionHistory.tsx    # File version history
│   │   │   │   ├── SecurityScanner.tsx   # AI code security scanner
│   │   │   │   └── ActivityTimeline.tsx  # Project activity log
│   │   │   └── react-workspace/      # React workspace panels
│   │   │       ├── ReactCodeEditor.tsx   # Monaco editor for React files
│   │   │       ├── SandpackPreview.tsx   # Sandpack React live preview
│   │   │       ├── ReactGroupChat.tsx    # React-mode agent chat
│   │   │       └── ReactTeamOverview.tsx # React agent team status
│   │   ├── tutorial/
│   │   │   ├── TutorialOverlay.tsx   # Animated step-by-step tour UI
│   │   │   └── TutorialButton.tsx    # Help button to replay tour
│   │   └── ui/                       # shadcn/ui primitives (40+ components)
│   │
│   ├── contexts/
│   │   ├── ApiKeyContext.tsx         # Global AI key + model selection
│   │   └── TutorialContext.tsx       # Tutorial state & step management
│   │
│   ├── hooks/
│   │   ├── useApiKeys.ts             # CRUD for user API keys
│   │   ├── useTheme.ts               # Dark/light theme logic
│   │   ├── useUsageStats.ts          # AI token usage stats
│   │   ├── use-toast.ts              # Toast notification hook
│   │   └── use-mobile.tsx            # Mobile breakpoint detection
│   │
│   ├── lib/
│   │   ├── defaultAgents.ts          # Pre-built agent team definitions
│   │   └── utils.ts                  # Tailwind `cn()` helper
│   │
│   ├── integrations/
│   │   ├── supabase/
│   │   │   └── client.ts             # Supabase JS client singleton
│   │   └── lovable/                  # Lovable cloud auth integration
│   │
│   └── test/                         # Vitest test files
│
├── supabase/
│   ├── config.toml                   # Supabase project config
│   ├── functions/
│   │   ├── agent-orchestrator/       # HTML/CSS/JS build pipeline (1085 lines)
│   │   │   └── index.ts
│   │   ├── react-orchestrator/       # React build pipeline
│   │   │   └── index.ts
│   │   └── agent-chat/               # Streaming chat for Prompt Builder
│   │       └── index.ts
│   └── migrations/                   # 16 sequential DB migrations
│       └── *.sql
```

---

## 4. Application Entry Points

### `src/main.tsx`
Bootstraps the entire React application by rendering `<App />` into `#root`.

### `src/App.tsx`
The root component. Sets up all **global providers** that wrap the entire app:

```
QueryClientProvider      → TanStack Query (server state management)
  TooltipProvider        → Radix UI tooltip context
    Toaster + Sonner     → Toast notification systems
    ApiKeyProvider       → Global AI key & model selection
      TutorialProvider   → Onboarding tutorial state
        BrowserRouter    → React Router v6
          Routes         → All page routes
```

**Route Map:**

| Path | Component | Access |
|---|---|---|
| `/` | `Index` | Public |
| `/login` | `Login` | Public |
| `/signup` | `Signup` | Public |
| `/forgot-password` | `ForgotPassword` | Public |
| `/reset-password` | `ResetPassword` | Public |
| `/dashboard` | `Dashboard` (layout) | Protected |
| `/dashboard` (index) | `Overview` | Protected |
| `/dashboard/projects` | `Projects` | Protected |
| `/dashboard/prompt-builder` | `PromptBuilder` | Protected |
| `/dashboard/agents` | `AIAgents` | Protected |
| `/dashboard/debug` | `DebugConsole` | Protected |
| `/dashboard/deploy` | `DeployPage` | Protected |
| `/dashboard/settings` | `SettingsPage` | Protected |
| `/dashboard/projects/:id` | `ProjectWorkspace` | Protected |
| `*` | `NotFound` | Public |

---

## 5. Routing Architecture

The Dashboard uses **nested routing** with `<Outlet />`. The `Dashboard.tsx` layout component renders the sidebar + header shell, and `<Outlet />` renders the active child route.

`ProjectWorkspace.tsx` is **outside** the Dashboard nested route (no sidebar) so it renders full-screen. It checks `project.tech_stack`:
- If `"react"` → lazy-loads and renders `<ReactWorkspace />`
- If `"vanilla"` (or anything else) → renders the HTML/CSS/JS workspace

---

## 6. Pages & Features

### 6.1 `Index.tsx` — Landing Page

The public-facing marketing page. Composed of:
- `Navbar` — logo + login/signup links
- `HeroSection` — headline, CTA buttons, animated tagline
- `AgentFlowVisual` — animated diagram showing the agent pipeline
- `FeatureShowcase` — feature cards (editor, preview, AI agents)
- `TrustBadges` — social proof / tech badges
- `Footer` — links and copyright
- `CustomCursor` — custom animated cursor effect

---

### 6.2 `Login.tsx` / `Signup.tsx`

Full authentication pages with:
- **Email + password** login/signup via `supabase.auth`
- **Google OAuth** via `supabase.auth.signInWithOAuth({ provider: 'google' })`
- Form validation using `react-hook-form` + `zod`
- Redirects to `/dashboard` on success
- Forgot password link → `/forgot-password`

### 6.3 `ForgotPassword.tsx` / `ResetPassword.tsx`

- `ForgotPassword`: Sends password reset email via `supabase.auth.resetPasswordForEmail()`
- `ResetPassword`: Lets user set a new password via `supabase.auth.updateUser({ password })`

---

### 6.4 `Dashboard.tsx` — Protected Layout Shell

**Purpose:** Authenticated wrapper that renders the app shell.

**Key behaviors:**
1. Subscribes to `supabase.auth.onAuthStateChange` — redirects to `/login` if no session
2. Auto-triggers the **Tutorial** on first login (800ms delay after render)
3. Renders the sticky header with:
   - Sidebar toggle (`SidebarTrigger`)
   - SyncSpace logo
   - Notifications bell (empty state)
   - Tutorial replay button (`TutorialButton`)
   - Theme toggle (`ThemeToggle`)
   - Profile dropdown (`ProfileDropdown`)
4. Renders `<TutorialOverlay />` for the guided tour
5. Renders `<Outlet />` for child dashboard pages

---

### 6.5 `Overview.tsx` — Dashboard Home

**Purpose:** High-level summary of user's workspace.

**Features:**
- Fetches in parallel: project count, agent count, prompt count
- 3 animated stat cards (click to navigate to section)
- Recent activity timeline (sorted by `updated_at` from projects + agents + prompts)
- Framer Motion stagger animations on load
- Decorative background blobs (CSS blur animations)

---

### 6.6 `Projects.tsx` — Project Management

**Purpose:** CRUD interface for all user projects.

**Features:**
- Grid of project cards (hover lift animation)
- **Create Project Dialog:**
  - Project Name field
  - AI Prompt (description) field
  - Framework selector: **React** or **HTML CSS** (visual button toggle)
  - "Coming Soon" badges for Next.js, Vue, Svelte
- **Edit Project** via 3-dot dropdown menu
- **Delete Project** with confirmation `AlertDialog`
- Auto-navigates to workspace after creating a React project
- Each card shows: name, description snippet, status badge, creation date, "Build" button

**Tech stack values stored:**
- `"react"` → React workspace with Sandpack
- `"vanilla"` → HTML/CSS/JS workspace with iframe

---

### 6.7 `ProjectWorkspace.tsx` — HTML/CSS/JS IDE

**Purpose:** Full-screen IDE for vanilla HTML/CSS/JS projects.

**State managed:**
| State | Type | Purpose |
|---|---|---|
| `messages` | `Message[]` | Agent conversation history |
| `files` | `ProjectFile[]` | All project files |
| `activeFile` | `string \| null` | Currently open file path |
| `isBuilding` | `boolean` | Build pipeline running |
| `currentStep` | `string` | Active agent step label |
| `panelView` | `PanelView` | Which panels are visible |
| `showHistory` | `boolean` | Toggle version history panel |
| `showSecurity` | `boolean` | Toggle security scanner panel |
| `showActivity` | `boolean` | Toggle activity timeline panel |

**Panel views:**
- `all` — Chat + Editor + Preview (3-pane default)
- `chat` — Chat only
- `editor` — Editor only
- `preview` — Preview only
- `editor+preview` — Editor + Preview
- `chat+editor` — Chat + Editor
- `team` — Team Overview (no panels, full agent status board)

**Realtime Subscriptions:**
- `project-messages-{id}` — INSERT on `project_messages` table
- `project-files-{id}` — All events on `project_files` table

**Core Functions:**

| Function | Purpose |
|---|---|
| `invokeStep(body)` | Makes authenticated POST to `agent-orchestrator` Edge Function for one step |
| `runPipeline(description)` | Full build: boss → planner → designer → backend → frontend → tester ⟷ debugger |
| `runUserReplyPipeline(message)` | Boss reads user message → queues steps → runs them → optional QA |
| `handleStartBuild()` | Entry point: starts full pipeline from project description |
| `handleUserMessage(message)` | Entry point: runs user reply pipeline after user sends follow-up |
| `handleFileChange(filePath, content)` | Optimistic update + Supabase DB sync for manual edits |
| `handleCreateFile(filePath)` | Creates new file (optimistic + DB insert) |

**Agent step → display label mapping:**
```
boss      → "Boss briefing..."
planner   → "Planning..."
designer  → "Designing..."
backend   → "Preparing data..."
frontend  → "Building..."
tester    → "QA testing..."
debugger  → "Debugging..."
done      → "Finishing..."
```

**Tech stack routing:** If `project.tech_stack === "react"`, lazy-loads `ReactWorkspace` instead.

---

### 6.8 `ReactWorkspace.tsx` — React IDE

**Purpose:** Full-screen IDE dedicated to React projects using Sandpack for live preview.

**Identical architecture to `ProjectWorkspace` but with:**
- Targets the **`react-orchestrator`** Edge Function (not `agent-orchestrator`)
- Different agent step map:

| Frontend Step | React Agent |
|---|---|
| `architect` | Architect |
| `component-designer` | Component Designer |
| `data-layer` | Data Layer |
| `code-generator` | Code Generator |
| `tester` | React Tester |
| `debugger` | React Debugger |

- Loads `sandpack_deps` from project DB record after build completes
- "Send to Debugger" feature: Sandpack preview can send errors directly to the AI pipeline
- Default active file: prefers `src/App.tsx`
- Shows `REACT` badge in toolbar

---

### 6.9 `PromptBuilder.tsx` — Prompt Design Studio

**Purpose:** Craft, test, iterate, save and version AI prompts.

**Features:**

1. **System Prompt editor** — defines AI persona
2. **User Message Template** — supports `{{variable}}` interpolation syntax
3. **Variable auto-detection** — regex `\{\{(\w+)\}\}` extracts vars → generates input fields
4. **Variable value inputs** — fill in values before running
5. **Run Prompt** — sends interpolated message to `agent-chat` Edge Function with streaming SSE response
6. **Follow-up messages** — continue the conversation thread
7. **Save Prompt** — saves to `prompts` table + creates version snapshot in `prompt_versions`
8. **Load Prompt** — dropdown of saved prompts
9. **Version History** — view/restore previous prompt versions
10. **Use as Project** — creates a new project from the current prompt and navigates to workspace

**Streaming implementation:**
- Uses `fetch` with `ReadableStream` for SSE
- Supports both OpenAI delta format and Gemini candidates format
- Renders assistant response incrementally as it streams

---

### 6.10 `AIAgents.tsx` — Agent Management

**Purpose:** Create and manage custom AI agents with roles, system prompts, and model configurations.

**Features:**
- Grid of `AgentCard` components
- Filter agents by project assignment
- **Create Default Team** — one-click inserts 7 pre-built agents (Boss, Planner, Designer, Frontend Dev, Backend Dev, Tester, Debugger, Deployer)
- **Create Agent** via `AgentFormDialog`
- **Edit Agent** — updates name, role, system prompt, model, project assignment
- **Delete Agent** with confirmation
- **Chat with Agent** — opens `AgentChatPanel` slide-in for direct agent conversation

**Agent fields:** `name`, `role`, `description`, `system_prompt`, `model`, `project_id`, `api_key_id`

---

### 6.11 `DebugConsole.tsx` — Live Dev Tools

**Purpose:** Browser-embedded developer console and network inspector.

**Features:**
1. **Console Log Interception** — overrides `console.log`, `.warn`, `.error`, `.debug` to capture all output
2. **Network Request Interception** — patches `window.fetch` to capture all HTTP requests/responses
3. **Log Viewer Tab:**
   - Level filters: All / Info / Warn / Error / Debug
   - Keyword search/filter
   - Timestamps with millisecond precision
   - Color-coded by severity
   - **AI Error Analysis** — "Analyze" button on errors/warnings sends to `agent-orchestrator` for AI explanation + suggested fix
4. **Network Tab:**
   - Lists all captured requests (method, path, status, duration)
   - Click to inspect: full URL, request body, response body (pretty-printed JSON)
5. Clear All button
6. Auto-scroll to latest log
7. Max retention: 500 logs, 200 network requests (circular buffer)

**AI Analysis response structure:**
```typescript
{
  explanation: string;
  severity: "low" | "medium" | "high" | "critical";
  suggestedFix?: string;
}
```

---

### 6.12 `DeployPage.tsx` — Deployment Manager

**Purpose:** UI for project deployment (partially implemented, future-ready).

**Features:**
- **Quick Deploy** — project selector + "Deploy to Production" / "Staging" buttons (shows coming soon toast)
- **Custom Domain** — input for custom domain connection
- **Recent Deployments** — maps existing projects to deployment records (shows status, version, timestamp)
- Auto-generates project URL slug: `{project-name}.synthi.app`
- Copy URL to clipboard
- Links to project workspace from deployment record

---

### 6.13 `SettingsPage.tsx` — Account Settings

**Purpose:** Comprehensive settings panel for profile, appearance, API keys, security, and usage.

**Sections:**

#### Profile Card
- Avatar upload (Supabase Storage `avatars` bucket, max 2MB, images only)
- Display name editing
- Phone number with country code selector
- Save Profile Info mutation

#### Appearance Card
- Dark/light mode toggle (`ThemeToggle`)

#### Usage Statistics Card
- Total tokens used (prompt + completion breakdown)
- Usage broken down by provider
- Real-time badge

#### API Keys Card (`data-tutorial="settings-api-keys"`)
- Add new key form: Label + Provider selector + masked API key input
- Supported providers: **OpenAI**, **Anthropic**, **Google Gemini**, **OpenRouter**
- Saved keys list with masked preview (`sk-...xxxx`) and delete button
- Keys stored in `user_api_keys` Supabase table

#### Security Card
- OAuth-only detection (Google sign-in users see info message)
- Change Password form (min 6 chars, confirmation match)
- Sign Out button (clears session, redirects to login)

---

## 7. Components

### 7.1 `AppSidebar.tsx`

The primary navigation component using shadcn's `Sidebar` primitive.

**Navigation items (with `data-tutorial` attributes for guided tour):**

| Label | Path | Tutorial Selector |
|---|---|---|
| Overview | `/dashboard` | `sidebar-overview` |
| Projects | `/dashboard/projects` | `sidebar-projects` |
| Prompt Builder | `/dashboard/prompt-builder` | `sidebar-prompt-builder` |
| AI Agents | `/dashboard/agents` | `sidebar-ai-agents` |
| Debug Console | `/dashboard/debug` | `sidebar-debug` |
| Deploy | `/dashboard/deploy` | `sidebar-deploy` |
| Settings | `/dashboard/settings` | `sidebar-settings` |

**Bottom section:**
- API Key selector dropdown (`data-tutorial="sidebar-api-key"`)
- AI Model selector (dynamically populated from `PROVIDER_MODELS` per selected key)
- Both selections persisted to `localStorage`

---

### 7.2 `CodeEditor.tsx` — HTML/CSS/JS Editor

**Purpose:** Monaco-based multi-file code editor for vanilla projects.

**Features:**
- File tree sidebar (folder structure derived from file paths)
- Active file tab display
- Monaco Editor (`@monaco-editor/react`) with auto language detection by extension
- Language map: `.html` → html, `.css` → css, `.js`/`.ts` → javascript/typescript, `.json` → json, `.md` → markdown
- Create new file via `+` button (prompts for path)
- File selection highlights in tree
- Dark/light theme sync with app theme
- On-change debounced callback → `handleFileChange` → Supabase DB update

---

### 7.3 `ReactCodeEditor.tsx` — React Project Editor

Same as `CodeEditor.tsx` but optimized for React multi-file projects. Supports `.tsx`, `.ts`, `.jsx` with TypeScript language mode.

---

### 7.4 `LivePreview.tsx` — HTML iframe Preview

**Purpose:** Renders HTML/CSS/JS project files in a sandboxed iframe.

**How it works:**
1. Finds `index.html` from the `files` array
2. Injects CSS from `styles.css` via `<style>` tag replacement
3. Injects JS from `app.js` and `data.js` via `<script>` tag replacement
4. Sets the iframe `srcdoc` attribute with the merged HTML
5. Re-renders on any file content change

---

### 7.5 `SandpackPreview.tsx` — React Sandpack Preview

**Purpose:** Full React live preview powered by CodeSandbox Sandpack.

**Features:**
- Converts `ProjectFile[]` array into Sandpack file format (`{ path: { code } }`)
- Merges `extraDeps` (dynamic dependencies stored from code-generator agent)
- Default dependencies: `react`, `react-dom`, `react-scripts`
- Sandpack template: `react`
- **Error boundary** — catches JS errors from preview and surfaces them
- **"Send to Debugger"** button — sends preview error text directly to `handleSendToDebugger` → AI fix pipeline
- Shows error panel with error message + stack trace when errors occur

---

### 7.6 `GroupChat.tsx` / `ReactGroupChat.tsx`

**Purpose:** Chat panel displaying the AI agent conversation thread.

**Features:**
- Renders all `Message[]` with agent name, role, content, and timestamp
- Differentiates `status` messages (shown as muted banners) vs `text`/`code` messages
- "Start Building" button (disabled while building)
- User input field for follow-up messages
- Markdown-style code block detection in messages
- "Apply Code" button on code messages → applies to active file
- Auto-scroll to latest message
- Loading spinner during build with step label

---

### 7.7 `VersionHistory.tsx`

**Purpose:** Side panel showing git-like version history for the active file.

**Features:**
- Reads `agent_build_steps` table filtered by project + file path
- Shows: agent name, timestamp, content preview
- "Restore" button → calls `onRestore(filePath, content)` → updates file

---

### 7.8 `SecurityScanner.tsx`

**Purpose:** AI-powered code security analysis panel.

**Features:**
- Scans all project files for security vulnerabilities
- Calls `agent-orchestrator` Edge Function with `action: "security_scan"`
- Returns findings with: severity, description, affected file, suggested fix
- "Apply Fix" button → applies AI-suggested fix to the file
- Color-coded severity badges (critical/high/medium/low)

---

### 7.9 `ActivityTimeline.tsx`

**Purpose:** Chronological log of all agent actions on the project.

**Features:**
- Reads `agent_build_steps` or `project_messages` table
- Shows agent name, action, file affected, timestamp
- Timeline-style visual layout with connecting lines

---

### 7.10 `TeamOverview.tsx` / `ReactTeamOverview.tsx`

**Purpose:** Visual dashboard showing each agent's status during a build.

**Features:**
- Grid of agent cards (Boss, Planner, Designer, etc.)
- Active agent highlighted while building
- Last message preview per agent
- Build progress indicator

---

### 7.11 `AgentCard.tsx`

**Purpose:** Card displaying a single agent's info.

**Props:** `agent`, `projectName`, `onEdit`, `onDelete`, `onChat`

**Displays:** Agent name, role badge, description, assigned project, model, action buttons (Edit / Delete / Chat)

---

### 7.12 `AgentChatPanel.tsx`

**Purpose:** Slide-in chat panel for direct conversation with a single agent.

**Features:**
- Calls `agent-chat` Edge Function with selected agent's system prompt + model
- Streaming SSE response rendering
- Message history maintained in component state
- Slides in from right side

---

### 7.13 `AgentFormDialog.tsx`

**Purpose:** Create/edit agent dialog.

**Fields:** Name, Description (optional), Role (dropdown), System Prompt (textarea), Model (text), Project assignment (dropdown), API Key assignment (dropdown)

---

### 7.14 `TutorialOverlay.tsx`

**Purpose:** Animated onboarding tour overlay.

**Features:**
- 11-step guided tour
- Spotlight effect on target elements (via `data-tutorial` attribute)
- Portal-based rendering (renders outside parent layout)
- Step content: icon + title + description
- Navigation: Prev / Next / Skip
- Progress dots indicator
- Keyboard navigation: `→`/`Enter` = Next, `←` = Prev, `Escape` = Skip
- Persists `syncspace_tutorial_seen = "true"` to localStorage on completion or skip

---

### 7.15 `ThemeToggle.tsx`

**Purpose:** Sun/Moon toggle button for dark/light mode.

**Behavior:**
- Reads from `useTheme` hook
- Toggles `dark` class on `<html>` element
- Persists preference to localStorage and Supabase profile on save

---

## 8. Context Providers

### 8.1 `ApiKeyContext.tsx`

**Purpose:** Global state for the currently selected AI provider key and model.

**Provides:**

| Value | Type | Purpose |
|---|---|---|
| `apiKeys` | `ApiKey[]` | All saved API keys for the user |
| `selectedKeyId` | `string \| null` | ID of the active key |
| `setSelectedKeyId` | `fn` | Changes active key + auto-selects default model |
| `selectedKey` | `ApiKey \| null` | Full key object of selected key |
| `selectedModel` | `string \| null` | Currently selected AI model identifier |
| `setSelectedModel` | `fn` | Changes active model |
| `isLoading` | `boolean` | Keys loading state |

**Persistence:** Both `selectedKeyId` and `selectedModel` are persisted to `localStorage` keys:
- `syncspace-active-api-key`
- `syncspace-active-model`

**Supported providers and their models:**

| Provider | Models |
|---|---|
| `openai` | GPT-4o, GPT-4 Turbo, GPT-3.5 Turbo, GPT-4o Mini |
| `anthropic` | Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Haiku |
| `gemini` | Gemini 1.5 Pro, 1.5 Flash, 2.5 Flash, 3 Flash |
| `openrouter` | Llama 3 70B, Mixtral 8x7B |

---

### 8.2 `TutorialContext.tsx`

**Purpose:** Manages the state and navigation of the onboarding tutorial.

**Provides:**

| Value | Type | Purpose |
|---|---|---|
| `isOpen` | `boolean` | Whether tutorial overlay is visible |
| `currentStep` | `number` | Current step index (0-based) |
| `totalSteps` | `number` | Total number of steps (11) |
| `step` | `TutorialStep` | Current step data object |
| `hasSeenTutorial` | `boolean` | Whether user has completed/skipped tour |
| `startTutorial` | `fn` | Opens tutorial from step 0 |
| `closeTutorial` | `fn` | Closes and marks as seen |
| `nextStep` | `fn` | Advances to next step (closes at end) |
| `prevStep` | `fn` | Goes back one step |
| `goToStep` | `fn(index)` | Jumps to specific step |
| `skipTutorial` | `fn` | Closes and marks as seen |

**Tutorial Steps (11 total):**

| # | ID | Target | Route |
|---|---|---|---|
| 1 | welcome | (center modal) | `/dashboard` |
| 2 | overview | `sidebar-overview` | `/dashboard` |
| 3 | projects | `sidebar-projects` | `/dashboard/projects` |
| 4 | prompt-builder | `sidebar-prompt-builder` | `/dashboard/prompt-builder` |
| 5 | ai-agents | `sidebar-ai-agents` | `/dashboard/agents` |
| 6 | api-key-config | `settings-api-keys` | `/dashboard/settings` |
| 7 | api-key-selector | `sidebar-api-key` | (current) |
| 8 | debug-console | `sidebar-debug` | `/dashboard/debug` |
| 9 | deploy | `sidebar-deploy` | `/dashboard/deploy` |
| 10 | settings | `sidebar-settings` | `/dashboard/settings` |
| 11 | finish | (center modal) | (current) |

---

## 9. Custom Hooks

### `useApiKeys.ts`

**Purpose:** CRUD operations for the `user_api_keys` Supabase table.

**Returns:**
- `apiKeys: ApiKey[]` — fetched via TanStack Query
- `isLoading: boolean`
- `addKey: UseMutationResult` — inserts a new key
- `deleteKey: UseMutationResult` — deletes a key by ID

**Types:**
```typescript
type ApiKeyProvider = "openai" | "anthropic" | "gemini" | "openrouter";
interface ApiKey {
  id: string;
  label: string;
  provider: ApiKeyProvider;
  api_key: string; // stored as masked in DB
  created_at: string;
}
```

---

### `useTheme.ts`

**Purpose:** Controls the app's dark/light theme.

**Returns:** `{ theme, setTheme }` — theme is `"light" | "dark" | "system"`

**Behavior:**
- On mount: reads from localStorage or system preference
- On change: updates `<html>` class attribute and localStorage

---

### `useUsageStats.ts`

**Purpose:** Fetches AI token usage statistics for the current user.

**Returns:**
```typescript
{
  total_tokens: number;
  prompt_tokens: number;
  completion_tokens: number;
  by_provider: Record<string, { total: number }>;
  recent_logs: UsageLog[];
}
```

---

### `use-toast.ts`

Wraps the Radix `useToast` primitive for imperative toast notifications.

---

### `use-mobile.tsx`

Returns `isMobile: boolean` based on a 768px media query breakpoint.

---

## 10. AI Agent System

### Default Agent Team (`src/lib/defaultAgents.ts`)

Pre-defined team of 7 specialized agents that work together in the build pipeline:

| Agent | Role | Responsibility |
|---|---|---|
| **Boss** | leader | Reads brief, assigns tasks, coordinates handoffs, reviews final output |
| **Planner** | planner | Breaks project into pages, components, sections; produces CHECKLIST.md |
| **Designer** | designer | Creates design spec: colors, fonts, spacing, component styles, animations |
| **Frontend Dev** | frontend | Writes complete index.html + styles.css + app.js |
| **Backend Dev** | backend | Designs data models; produces data.js with realistic mock content |
| **Tester** | tester | QA against CHECKLIST.md; outputs bug report with QA_STATUS block |
| **Debugger** | debugger | Fixes all bugs from Tester report; outputs complete corrected files |
| **Deployer** | deployer | Generates deployment configs (netlify.toml, vercel.json, Dockerfile) |

All default agents use **`google/gemini-2.5-flash`** as the default model.

---

## 11. Supabase Edge Functions

### 11.1 `agent-orchestrator` — HTML/CSS/JS Build Engine

**Location:** `supabase/functions/agent-orchestrator/index.ts` (~1085 lines)

**Endpoint:** `POST /functions/v1/agent-orchestrator`

**Purpose:** Orchestrates the multi-agent build pipeline for vanilla HTML/CSS/JS projects.

**Request body schema:**
```typescript
{
  step: "boss" | "planner" | "designer" | "backend" | "frontend" | "tester" | "debugger" | "done";
  project_id: string;
  user_id: string;
  global_api_key_id: string;
  model?: string;
  description?: string;    // for "boss" step
  task?: string | null;     // task from boss for this agent
  qa_round?: number;        // for tester/debugger
  continue_from?: "user_reply"; // for follow-up messages
  user_message?: string;    // for user_reply
  action?: "analyze_error"; // for debug console AI analysis
  error_message?: string;   // for analyze_error action
}
```

**Response schema:**
```typescript
{
  success: boolean;
  next_step?: string;       // next agent to run ("" or "done" = pipeline complete)
  task_map?: Record<string, string>; // boss assigns tasks to agents
  step_queue?: Array<{ step: string; task: string }>; // for user_reply
  qa_round?: number;
  error?: string;
}
```

**Internal flow for each step:**

1. **Authenticate** — verifies JWT, fetches user's API key + provider from DB
2. **Build context** — reads full conversation history + current project files
3. **Call AI** — sends system prompt + context to AI provider API
4. **Parse code blocks** — extracts ```` ```filename ``` ```` blocks from AI response
5. **Save message** — inserts agent message into `project_messages`
6. **Upsert files** — saves/updates each code block to `project_files`
7. **Return control** — tells frontend which step to call next

**Code block extractor:** Parses ` ```lang\ncontent``` ` blocks. Language label can be:
- A filename with extension: ` ```index.html ``` `
- A language identifier: ` ```javascript ``` ` → mapped to `app.js`

**QA Loop logic:**
- Tester outputs `QA_STATUS` block: `ALL_CLEAR` or `BUGS_FOUND: N`
- If bugs found and `qaRound < MAX_QA_ITERATIONS (4)`: next_step = "debugger"
- If debugger runs: next_step = "tester"
- If `ALL_CLEAR` or max iterations reached: next_step = "done"

**AI Provider routing:**
| Provider | API URL | Auth |
|---|---|---|
| openai | `api.openai.com/v1/chat/completions` | Bearer token |
| anthropic | `api.anthropic.com/v1/messages` | x-api-key header |
| gemini | `generativelanguage.googleapis.com/.../generateContent` | URL query param |
| openrouter | `openrouter.ai/api/v1/chat/completions` | Bearer token |

---

### 11.2 `react-orchestrator` — React Build Engine

**Location:** `supabase/functions/react-orchestrator/index.ts`

**Purpose:** Same as `agent-orchestrator` but for React projects with specialized agents.

**Agent pipeline:**
```
Boss → Architect → Component Designer → Data Layer → Code Generator → Tester ⟷ Debugger
```

**React-specific agents:**

| Agent | Responsibility |
|---|---|
| Architect | Designs file structure, component hierarchy, routing plan |
| Component Designer | Creates visual design system, component specifications |
| Data Layer | Generates typed TypeScript interfaces, mock data, hooks structure |
| Code Generator | Writes ALL React component files (`.tsx`, hooks, utils) |
| React Tester | QA specific to React: prop types, hook usage, import resolution |
| React Debugger | Fixes React-specific issues: missing imports, broken JSX, type errors |

**Extra feature:** After pipeline completes, loads `sandpack_deps` from project DB record to inject dynamic npm dependencies into Sandpack.

---

### 11.3 `agent-chat` — Streaming Chat

**Location:** `supabase/functions/agent-chat/index.ts`

**Purpose:** Powers the Prompt Builder's streaming AI chat responses.

**Request body:**
```typescript
{
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  systemPrompt: string;
  model: string;
  global_api_key_id: string;
}
```

**Response:** Server-Sent Events (SSE) stream using the same format as the AI provider (OpenAI delta or Gemini candidates). The frontend reads this as a `ReadableStream`.

---

## 12. Database Schema

All tables use **Row Level Security (RLS)** — users can only access their own data.

### `profiles`
```sql
id            UUID PRIMARY KEY
user_id       UUID UNIQUE → auth.users (CASCADE DELETE)
display_name  TEXT
avatar_url    TEXT
theme_preference TEXT DEFAULT 'system'
phone_number  TEXT
created_at    TIMESTAMPTZ
updated_at    TIMESTAMPTZ
```
- Auto-created by trigger `on_auth_user_created` on new user signup
- Google OAuth users get `display_name` from `raw_user_meta_data.full_name`

---

### `projects`
```sql
id           UUID PRIMARY KEY
user_id      UUID → auth.users
name         TEXT NOT NULL
description  TEXT
status       TEXT DEFAULT 'active'
tech_stack   TEXT DEFAULT 'react'   -- "react" | "vanilla"
sandpack_deps JSONB                 -- npm dependencies for React projects
created_at   TIMESTAMPTZ
updated_at   TIMESTAMPTZ
```

---

### `project_files`
```sql
id               UUID PRIMARY KEY
project_id       UUID → projects (CASCADE DELETE)
user_id          UUID → auth.users
file_path        TEXT NOT NULL     -- e.g. "index.html", "src/App.tsx"
content          TEXT DEFAULT ''
updated_by_agent TEXT              -- agent name or "You" (manual edit)
updated_at       TIMESTAMPTZ
```
- **Realtime enabled:** Frontend subscribes to changes for live file sync

---

### `project_messages`
```sql
id           UUID PRIMARY KEY
project_id   UUID → projects (CASCADE DELETE)
user_id      UUID → auth.users
agent_name   TEXT NOT NULL        -- "Boss", "Planner", "You", etc.
agent_role   TEXT NOT NULL        -- "leader", "planner", "user", etc.
content      TEXT NOT NULL
message_type TEXT DEFAULT 'text'  -- "text" | "code" | "status"
created_at   TIMESTAMPTZ
```
- **Realtime enabled:** Frontend subscribes INSERT events

---

### `agents`
```sql
id            UUID PRIMARY KEY
user_id       UUID → auth.users
project_id    UUID → projects (nullable, for scoped agents)
api_key_id    UUID → user_api_keys (nullable)
name          TEXT NOT NULL
description   TEXT
role          TEXT NOT NULL
system_prompt TEXT NOT NULL
model         TEXT NOT NULL
created_at    TIMESTAMPTZ
updated_at    TIMESTAMPTZ
```

---

### `prompts`
```sql
id                    UUID PRIMARY KEY
user_id               UUID → auth.users
name                  TEXT NOT NULL
system_prompt         TEXT NOT NULL
user_message_template TEXT NOT NULL
model                 TEXT NOT NULL
variables             TEXT[]        -- extracted {{variable}} names
created_at            TIMESTAMPTZ
updated_at            TIMESTAMPTZ
```

---

### `prompt_versions`
```sql
id                    UUID PRIMARY KEY
prompt_id             UUID → prompts (CASCADE DELETE)
user_id               UUID → auth.users
version_number        INTEGER NOT NULL
system_prompt         TEXT NOT NULL
user_message_template TEXT NOT NULL
model                 TEXT NOT NULL
variables             TEXT[]
created_at            TIMESTAMPTZ
```

---

### `user_api_keys`
```sql
id         UUID PRIMARY KEY
user_id    UUID → auth.users (CASCADE DELETE)
label      TEXT NOT NULL
provider   TEXT NOT NULL    -- "openai" | "anthropic" | "gemini" | "openrouter"
api_key    TEXT NOT NULL    -- stored as-is (consider encrypting in production)
created_at TIMESTAMPTZ
```

---

### `api_usage_logs`
```sql
id               UUID PRIMARY KEY
user_id          UUID → auth.users
api_key_id       UUID → user_api_keys
provider         TEXT
model            TEXT
prompt_tokens    INTEGER DEFAULT 0
completion_tokens INTEGER DEFAULT 0
total_tokens     INTEGER DEFAULT 0
created_at       TIMESTAMPTZ
```

---

### `agent_build_steps`
```sql
id          UUID PRIMARY KEY
project_id  UUID → projects
user_id     UUID → auth.users
agent_name  TEXT
step_name   TEXT
file_path   TEXT
content     TEXT
created_at  TIMESTAMPTZ
```

---

## 13. Workspace Modes

### HTML/CSS/JS Mode (`tech_stack = "vanilla"`)

```
ProjectWorkspace.tsx
├── GroupChat.tsx          (AI chat panel)
├── CodeEditor.tsx         (Monaco editor)
│   ├── VersionHistory.tsx (slide-in)
│   ├── SecurityScanner.tsx (slide-in)
│   └── ActivityTimeline.tsx (slide-in)
└── LivePreview.tsx        (iframe renderer)
```

**Preview mechanism:** Merges `index.html` + `styles.css` + `app.js` + `data.js` into a single iframe `srcdoc` for instant rendering.

---

### React Mode (`tech_stack = "react"`)

```
ReactWorkspace.tsx
├── ReactGroupChat.tsx     (AI chat panel)
├── ReactCodeEditor.tsx    (Monaco editor)
│   ├── VersionHistory.tsx (shared component)
│   ├── SecurityScanner.tsx (shared component)
│   └── ActivityTimeline.tsx (shared component)
└── SandpackPreview.tsx    (Sandpack bundler + renderer)
```

**Preview mechanism:** CodeSandbox Sandpack handles full bundling, module resolution, npm dependencies, and hot reload — identical to a real React development environment.

---

## 14. Authentication System

**Provider:** Supabase Auth

**Methods supported:**
1. Email + Password (signup, login, forgot password, reset password)
2. Google OAuth (`provider: 'google'`)

**Session management:**
- `Dashboard.tsx` subscribes to `supabase.auth.onAuthStateChange`
- Also calls `supabase.auth.getSession()` on mount for initial check
- Redirects to `/login` if no active session

**Profile creation:**
- PostgreSQL trigger `on_auth_user_created` fires after `auth.users` INSERT
- Auto-creates row in `profiles` with `display_name` from user metadata

**Google OAuth profile:**
- Separate trigger `handle_google_oauth_user` creates/updates profile with Google name and avatar on OAuth login

**Edge Function authentication:**
- All Edge Functions accept `Authorization: Bearer {access_token}` header
- Also accept `apikey: {anon_key}` header
- Fall back to anon key if no session (for public-ish endpoints)

---

## 15. Build Pipeline (HTML/CSS/JS)

Full sequential pipeline triggered by `handleStartBuild()`:

```
1. BOSS (step: "boss")
   Input:  project description
   Output: task_map { Planner: "...", Designer: "...", "Backend Dev": "...", "Frontend Dev": "..." }
   Next:   "planner"

2. PLANNER (step: "planner")
   Input:  boss task from task_map
   Output: Site architecture + CHECKLIST.md (in code block)
   Next:   "designer"

3. DESIGNER (step: "designer")
   Input:  designer task from task_map
   Output: Design spec (colors, fonts, components) in markdown
   Next:   "backend"

4. BACKEND DEV (step: "backend")
   Input:  backend task from task_map
   Output: data.js file with window.siteData (realistic content)
   Next:   "frontend"

5. FRONTEND DEV (step: "frontend")
   Input:  frontend task from task_map
   Output: index.html + styles.css + app.js (complete files)
   Next:   "tester"

6. TESTER (step: "tester", qa_round: N)
   Input:  all conversation history + all project files
   Output: QA report table + QA_STATUS block (ALL_CLEAR or BUGS_FOUND: N)
   Next:   "debugger" (if bugs) or "done" (if clear)

7. DEBUGGER (step: "debugger", qa_round: N)
   Input:  tester bug report + all project files
   Output: Complete corrected files
   Next:   "tester" (increments qa_round)

   [Loop: steps 6-7 repeat up to MAX_QA_ITERATIONS = 4 times]

8. DONE (step: "done")
   Boss sends wrap-up completion message
   Next:   "" (pipeline ends)
```

---

## 16. Build Pipeline (React)

Full sequential pipeline triggered by `handleStartBuild()` in `ReactWorkspace`:

```
1. BOSS (step: "boss")
   Output: task_map for React agents
   Next:   "architect"

2. ARCHITECT (step: "architect")
   Output: File structure plan, component tree, routing design
   Next:   "component-designer"

3. COMPONENT DESIGNER (step: "component-designer")
   Output: Visual system, component specs, Tailwind classes
   Next:   "data-layer"

4. DATA LAYER (step: "data-layer")
   Output: TypeScript interfaces, mock data, custom hooks
   Next:   "code-generator"

5. CODE GENERATOR (step: "code-generator")
   Output: All React .tsx files (App.tsx, components, pages, hooks)
           Also stores sandpack_deps in project DB record
   Next:   "tester"

6. REACT TESTER (step: "tester")
   Verifies: imports, exports, prop types, hook rules, JSX validity
   Next:   "debugger" or "done"

7. REACT DEBUGGER (step: "debugger")
   Fixes: broken imports, type errors, missing components, JSX issues
   Next:   "tester"

   [Loop: up to MAX_QA_ITERATIONS = 3 times]

8. DONE — pipeline complete
```

After pipeline: loads `sandpack_deps` from DB → passes to `SandpackPreview` as `extraDeps`.

---

## 17. API Key & Model Management

### Storage
- Keys stored in `user_api_keys` table in Supabase
- Active key ID and model stored in `localStorage`
- Available globally via `ApiKeyContext`

### Selection flow when creating a project
```
User selects key → ApiKeyContext.setSelectedKeyId()
                 → Auto-selects first model for that provider
                 → Saves to localStorage
```

### How Edge Functions use the key
```typescript
// In ProjectWorkspace.tsx / ReactWorkspace.tsx:
const payload = {
  ...body,
  global_api_key_id: selectedKeyId,  // from context
  model: selectedModel || undefined,  // from context
};
```

```typescript
// In agent-orchestrator/index.ts:
const { data: keyRow } = await supabase
  .from("user_api_keys")
  .select("api_key, provider")
  .eq("id", global_api_key_id)
  .single();

// Then uses keyRow.api_key + keyRow.provider to call the correct AI API
```

---

## 18. Tutorial System

The onboarding tutorial is a 11-step guided tour that:

1. **Auto-starts** on first login (800ms delay after dashboard renders)
2. **Highlights target elements** using `data-tutorial` attributes
3. **Navigates across pages** using React Router at each step
4. **Supports keyboard navigation** (← → Enter Escape)
5. **Persists state** via `localStorage` key `syncspace_tutorial_seen`
6. **Can be replayed** via the `?` help button in the dashboard header

```
Auto-trigger: Dashboard.tsx detects !hasSeenTutorial → calls startTutorial()
Tutorial state: TutorialContext (isOpen, currentStep)
UI rendering: TutorialOverlay.tsx (portal, positioned near target element)
Replay: TutorialButton.tsx → calls startTutorial()
Completion: closeTutorial() or skipTutorial() → sets localStorage flag
```

---

## 19. Debug Console

The Debug Console is a **built-in browser developer tools replacement** that works entirely within the React app:

### Console Interception
```javascript
// Overrides global console methods:
console.log = (...args) => { original.log(...args); addLog("info", args); };
console.warn = (...args) => { original.warn(...args); addLog("warn", args); };
console.error = (...args) => { original.error(...args); addLog("error", args); };
console.debug = (...args) => { original.debug(...args); addLog("debug", args); };
```

### Network Interception
```javascript
// Patches window.fetch globally:
window.fetch = async (...args) => {
  // Captures: method, URL, request body, response body, status, duration
  // Stores in requests[] state
};
```

### AI Error Analysis
When user clicks "Analyze" on an error log:
1. Sends `{ action: "analyze_error", error_message }` to `agent-orchestrator`
2. Returns `{ explanation, severity, suggestedFix }`
3. Displays inline below the log entry
4. Falls back to mock analysis if AI call fails

---

## 20. Deploy System

Currently partially implemented — provides the UI structure for future full deployment integration:

### Current functionality:
- Maps projects to "deployment records" based on `updated_at` timestamps
- Shows project-based URL slugs (`{name}.synthi.app`)
- Copy URL to clipboard
- "Deploy to Production" shows coming-soon toast
- Custom domain input (not yet connected to infrastructure)

### Future intent:
- Vercel / Netlify API integration
- Edge Function routing for `{slug}.synthi.app` subdomains
- Git-based versioning
- Staging environments
- Environment variable management

---

## 21. Data Flow Diagrams

### New Project Creation

```
User fills dialog (name, prompt, framework)
    → createMutation.mutate()
    → INSERT into projects table
    → if "react": navigate to /dashboard/projects/{id}
    → ProjectWorkspace detects tech_stack="react"
    → Lazy loads ReactWorkspace
    → User clicks "Start Building"
    → handleStartBuild()
    → runPipeline(description)
    → invokeStep({ step: "boss", description })
    → Edge Function → AI API → response
    → Files saved to project_files
    → Realtime event → frontend updates file tree + editor
    → iframe/Sandpack re-renders
```

### User Follow-up Message

```
User types message in GroupChat
    → handleUserMessage(message)
    → Optimistic UI: adds "You" message to chat
    → INSERT into project_messages (user message)
    → runUserReplyPipeline(message)
        → Boss reads message → returns step_queue
        → For each step in queue: invokeStep()
        → If frontend/code steps: run QA loop
        → Boss sends done message
    → toast.success("Done! Changes applied.")
```

---

## 22. Environment Variables

Required in `.env` file:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
```

The anon key (`VITE_SUPABASE_PUBLISHABLE_KEY`) is used as:
1. The `apikey` header in all Supabase requests
2. Fallback bearer token if user session is not available in Edge Functions

Edge Functions read their own secrets via `Deno.env.get()` — these are set in Supabase dashboard under project secrets.

---

## 23. Development Scripts

```bash
# Start development server (Vite HMR)
npm run dev

# Build production bundle
npm run build

# Build in development mode (source maps)
npm run build:dev

# Preview production build locally
npm run preview

# Lint codebase
npm run lint

# Run unit tests (single pass)
npm run test

# Run unit tests in watch mode
npm run test:watch
```

**Supabase CLI (for Edge Functions and migrations):**
```bash
# Login to Supabase CLI
npx supabase login

# Run Edge Functions locally
npx supabase functions serve

# Deploy Edge Function
npx supabase functions deploy agent-orchestrator
npx supabase functions deploy react-orchestrator
npx supabase functions deploy agent-chat

# Run pending migrations
npx supabase db push
```

---

## 24. Future Roadmap

### Phase 2 (Planned)
- [ ] AI editing for specific components only
- [ ] Save/load project state (already in DB schema)
- [ ] Full npm dependency support for React
- [ ] Project export as ZIP

### Phase 3 (Planned)
- [ ] Advanced VS Code-style UI
- [ ] Full version history/git-like branching
- [ ] One-click deploy (Vercel/Netlify API integration)

### Phase 4 (Future)
- [ ] WebContainers (real Node.js terminal in browser)
- [ ] Full-stack app support (backend + DB generation)
- [ ] Real-time collaboration (multiple users)
- [ ] Vue, Next.js, Svelte framework support
- [ ] AI memory for project context across sessions
- [ ] Dependency auto-detection from import parsing
- [ ] Template presets (portfolio, dashboard, e-commerce)

---

## 🔑 Key Design Decisions

| Decision | Rationale |
|---|---|
| **Step-by-step Edge Function calls** | Avoids 150s timeout; each agent runs in ~30-60s |
| **Supabase Realtime** | Files + messages sync instantly across all subscribers without polling |
| **Lazy loading ReactWorkspace** | Keeps the vanilla workspace fast; Sandpack is heavy (~2MB) |
| **QA loop cap (4 iterations)** | Prevents infinite loops; ensures forward progress |
| **BYOK (Bring Your Own Key)** | Users pay their own AI provider costs; no platform markup |
| **localStorage key persistence** | Survives page refresh without database round-trip |
| **Optimistic UI updates** | Manual file edits reflect instantly; DB sync follows |
| **Context-window management** | Messages truncated at 6000 chars; files at 8000 chars per file to stay within AI limits |

---

*Documentation generated: April 2026 | SyncSpace v0.1 MVP*
