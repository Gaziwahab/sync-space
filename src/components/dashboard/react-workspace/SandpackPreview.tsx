import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import {
  SandpackProvider,
  SandpackLayout,
  SandpackPreview as SandpackPreviewPanel,
  useSandpack,
  SandpackConsumer,
} from "@codesandbox/sandpack-react";
import { Monitor, RefreshCw, AlertTriangle, Bug, Smartphone, Tablet, Laptop, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";

interface ProjectFile {
  id: string;
  file_path: string;
  content: string;
}

interface SandpackPreviewProps {
  files: ProjectFile[];
  activeFile?: string | null;
  extraDeps?: Record<string, string>;
  onSendToDebugger?: (errorText: string) => void;
}

// ─── BASE DEPENDENCY MAP (exact pinned versions to avoid CDN resolution issues) ─
export const REACT_SANDPACK_BASE_DEPS: Record<string, string> = {
  "react": "18.2.0",
  "react-dom": "18.2.0",
  "react-router-dom": "6.20.0",
  "@radix-ui/react-dialog": "1.0.5",
  "@radix-ui/react-dropdown-menu": "2.0.6",
  "@radix-ui/react-slot": "1.0.2",
  "@radix-ui/react-tabs": "1.1.0",
  "@radix-ui/react-toast": "1.1.5",
  "@radix-ui/react-tooltip": "1.0.7",
  "@radix-ui/react-separator": "1.1.0",
  "@radix-ui/react-popover": "1.0.7",
  "@radix-ui/react-label": "2.0.2",
  "class-variance-authority": "0.7.0",
  "clsx": "2.0.0",
  "tailwind-merge": "2.1.0",
  "lucide-react": "0.400.0",
  "framer-motion": "10.18.0",
};

// ─── FILE STATE MAPPING ─────────────────────────────────────────────────────
function filesToSandpack(
  files: ProjectFile[],
  activeFile?: string | null,
): Record<string, { code: string; active?: boolean }> {
  const sandpackFiles: Record<string, { code: string; active?: boolean }> = {};
  for (const f of files) {
    // Sandpack expects paths with leading /
    const key = f.file_path.startsWith("/") ? f.file_path : `/${f.file_path}`;
    sandpackFiles[key] = {
      code: f.content,
      active: f.file_path === activeFile,
    };
  }
  return sandpackFiles;
}

// ─── DEVICE WIDTHS ──────────────────────────────────────────────────────────
type DeviceWidth = "mobile" | "tablet" | "desktop" | "full";
const DEVICE_WIDTHS: Record<DeviceWidth, string> = {
  mobile: "375px",
  tablet: "768px",
  desktop: "1280px",
  full: "100%",
};
const DEVICE_ICONS: Record<DeviceWidth, React.ElementType> = {
  mobile: Smartphone,
  tablet: Tablet,
  desktop: Laptop,
  full: Maximize2,
};

// ─── ERROR OVERLAY (child of SandpackProvider) ──────────────────────────────
function SandpackErrorBadge({ onSendToDebugger }: { onSendToDebugger?: (text: string) => void }) {
  return (
    <SandpackConsumer>
      {(sandpack) => {
        const status = sandpack?.status;
        const errorCount = status === "idle" ? 0 : 0;
        // We don't have access to console errors via SandpackConsumer directly,
        // but the preview panel itself will show errors.
        // The button below lets users manually report errors.
        if (!onSendToDebugger) return null;
        return null;
      }}
    </SandpackConsumer>
  );
}

export function SandpackPreview({
  files,
  activeFile,
  extraDeps,
  onSendToDebugger,
}: SandpackPreviewProps) {
  const [device, setDevice] = useState<DeviceWidth>("full");
  const [refreshKey, setRefreshKey] = useState(0);
  const [showErrorPanel, setShowErrorPanel] = useState(false);
  const prevFilesRef = useRef<string>("");

  // Merge base + extra dependencies
  const mergedDeps = useMemo(
    () => ({ ...REACT_SANDPACK_BASE_DEPS, ...(extraDeps || {}) }),
    [extraDeps],
  );

  // Convert project files to Sandpack format
  const sandpackFiles = useMemo(
    () => filesToSandpack(files, activeFile),
    [files, activeFile],
  );

  // Check if we have React source files
  const hasFiles = files.some(
    (f) => f.file_path.startsWith("src/") || f.file_path === "index.css",
  );

  // Check if main.tsx and App.tsx exist
  const hasEntry = files.some(
    (f) => f.file_path === "src/main.tsx" || f.file_path === "main.tsx",
  );

  const handleRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  // Device simulator buttons
  const deviceButtons: { device: DeviceWidth; label: string }[] = [
    { device: "mobile", label: "Mobile (375px)" },
    { device: "tablet", label: "Tablet (768px)" },
    { device: "desktop", label: "Desktop (1280px)" },
    { device: "full", label: "Full Width" },
  ];

  if (!hasFiles) {
    return (
      <div className="flex flex-col h-full">
        <div className="px-3 py-2 border-b border-border flex items-center gap-2">
          <Monitor className="h-4 w-4 text-accent" />
          <span className="font-semibold text-sm">React Preview</span>
        </div>
        <div className="flex items-center justify-center flex-1">
          <div className="text-center">
            <Monitor className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">React preview will appear once code is generated</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="px-3 py-1.5 border-b border-border flex items-center gap-2 shrink-0">
        <Monitor className="h-4 w-4 text-accent" />
        <span className="font-semibold text-xs">React Preview</span>

        {/* Device simulator toggles */}
        <div className="flex items-center gap-0.5 ml-auto p-0.5 bg-muted/30 rounded-md">
          <TooltipProvider>
            {deviceButtons.map(({ device: d, label }) => {
              const Icon = DEVICE_ICONS[d];
              return (
                <Tooltip key={d}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={device === d ? "default" : "ghost"}
                      size="icon"
                      className={`h-6 w-6 ${device === d ? "bg-primary text-primary-foreground" : ""}`}
                      onClick={() => setDevice(d)}
                    >
                      <Icon className="h-3 w-3" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="text-xs">{label}</TooltipContent>
                </Tooltip>
              );
            })}
          </TooltipProvider>
        </div>

        {/* Send to Debugger button */}
        {onSendToDebugger && (
          <Button
            variant="ghost"
            size="sm"
            className="h-6 text-[10px] px-2 text-orange-400 hover:text-orange-300 hover:bg-orange-500/10"
            onClick={() => onSendToDebugger("Fix all Sandpack runtime errors and broken imports in the React project.")}
            title="Send errors to React Debugger"
          >
            <Bug className="h-3 w-3 mr-1" />
            Fix Errors
          </Button>
        )}

        {/* Refresh */}
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleRefresh}>
          <RefreshCw className="h-3 w-3 text-muted-foreground" />
        </Button>
      </div>

      {/* Sandpack Provider */}
      <div
        className="flex-1 overflow-hidden flex justify-center bg-[#1a1a1a]"
        key={refreshKey}
      >
        <div
          style={{
            width: DEVICE_WIDTHS[device],
            maxWidth: "100%",
            height: "100%",
            transition: "width 0.3s ease",
          }}
        >
          <SandpackProvider
            template="react-ts"
            files={sandpackFiles}
            customSetup={{
              dependencies: mergedDeps,
              entry: hasEntry ? "/src/main.tsx" : undefined,
            }}
            options={{
              externalResources: [
                "https://cdn.tailwindcss.com",
              ],
              autorun: true,
              recompileMode: "delayed",
              recompileDelay: 600,
            }}
            theme="dark"
          >
            <SandpackLayout style={{ height: "100%", border: "none", background: "transparent" }}>
              <SandpackPreviewPanel
                showNavigator={true}
                showOpenInCodeSandbox={false}
                showRefreshButton={false}
                style={{ height: "100%", flex: 1 }}
              />
            </SandpackLayout>
          </SandpackProvider>
        </div>
      </div>
    </div>
  );
}
