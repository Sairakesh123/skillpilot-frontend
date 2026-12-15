import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Keyboard,
  LogIn,
  Moon,
  RotateCcw,
  Save,
  Sliders,
  Sun,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/shared/PageHeader";
import { useAuthStore } from "@/stores/useAuthStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useSessionStore } from "@/stores/useSessionStore";
import { useUIStore } from "@/stores/useUIStore";
import * as api from "@/lib/api-client";
import { getInitials } from "@/lib/utils";
import type { CodingLanguage } from "@/types/api";

const settingsSchema = z.object({
  targetRole: z.string().trim().min(2, "Enter a target role (min 2 chars)."),
  targetLevel: z.enum(["Junior", "Mid-Level", "Senior", "Staff"]),
  defaultLanguage: z.enum(["Java", "Python"]),
  editorFontSize: z.number().min(11).max(20),
  editorWordWrap: z.boolean(),
});

type SettingsValues = z.infer<typeof settingsSchema>;

const SHORTCUTS = [
  { keys: "Ctrl + K", desc: "Open Global Command Palette" },
  { keys: "Ctrl + Enter", desc: "Submit Interview Answer" },
  { keys: "Ctrl + '", desc: "Run Coding Studio Tests" },
  { keys: "Esc", desc: "Close Open Drawers & Dialogs" },
];

export function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const { theme, setTheme } = useUIStore();
  const setSessionLanguage = useSessionStore((s) => s.setLanguage);
  const prefs = usePreferencesStore();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      targetRole: prefs.targetRole,
      targetLevel: prefs.targetLevel,
      defaultLanguage: prefs.defaultLanguage,
      editorFontSize: prefs.editorFontSize,
      editorWordWrap: prefs.editorWordWrap,
    },
  });

  const targetLevel = watch("targetLevel");
  const defaultLanguage = watch("defaultLanguage");
  const editorFontSize = watch("editorFontSize");
  const editorWordWrap = watch("editorWordWrap");

  const onSubmit = (values: SettingsValues) => {
    prefs.updatePreferences(values);
    setSessionLanguage(values.defaultLanguage as CodingLanguage);
    reset(values);
    toast.success("Workspace preferences saved");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace Preferences"
        title="Settings & Profile"
        description="Configure your candidate profile, Coding Studio defaults, theme, and keyboard shortcuts."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Account & Google OAuth Status */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-primary" />
              Account Identity
            </CardTitle>
            <CardDescription>
              Managed via Google OAuth2 session authentication.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {user ? (
              <div className="flex items-center gap-3.5 rounded-xl border border-border bg-secondary/35 p-4">
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name || "User"}
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-full object-cover ring-1 ring-border"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-sm font-semibold text-white">
                    {getInitials(user.name)}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium text-foreground">
                      {user.name || "Candidate"}
                    </span>
                    <Badge variant="success">Connected</Badge>
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-dashed border-border p-4">
                <p className="text-xs text-muted-foreground">
                  Sign in with Google to associate interview sessions and
                  reports with your account.
                </p>
                <Button size="sm" onClick={api.googleLogin}>
                  <LogIn className="h-4 w-4" />
                  Sign in with Google
                </Button>
              </div>
            )}

            {/* Theme Selector */}
            <div className="space-y-2 pt-2">
              <div className="text-xs font-medium text-foreground">
                Interface Theme
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                    theme === "dark"
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border text-muted-foreground hover:bg-secondary/60"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark Mode
                </button>
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors ${
                    theme === "light"
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border text-muted-foreground hover:bg-secondary/60"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light Mode
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preferences Form */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sliders className="h-4 w-4 text-primary" />
              Interview &amp; Editor Preferences
            </CardTitle>
            <CardDescription>
              Saved automatically to your workspace profile.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Target Role
                  </label>
                  <Input
                    placeholder="e.g. Backend Engineer"
                    {...register("targetRole")}
                  />
                  {errors.targetRole && (
                    <p className="text-xs text-rose-400">
                      {errors.targetRole.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Target Level
                  </label>
                  <Select
                    value={targetLevel}
                    onValueChange={(v) =>
                      setValue("targetLevel", v as SettingsValues["targetLevel"], {
                        shouldDirty: true,
                      })
                    }
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Junior">Junior</SelectItem>
                      <SelectItem value="Mid-Level">Mid-Level</SelectItem>
                      <SelectItem value="Senior">Senior</SelectItem>
                      <SelectItem value="Staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Default Coding Language
                  </label>
                  <Select
                    value={defaultLanguage}
                    onValueChange={(v) =>
                      setValue("defaultLanguage", v as CodingLanguage, {
                        shouldDirty: true,
                      })
                    }
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Java">Java</SelectItem>
                      <SelectItem value="Python">Python</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Editor Font Size ({editorFontSize}px)
                  </label>
                  <Select
                    value={String(editorFontSize)}
                    onValueChange={(v) =>
                      setValue("editorFontSize", Number(v), {
                        shouldDirty: true,
                      })
                    }
                  >
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[12, 13, 14, 15, 16, 18].map((sz) => (
                        <SelectItem key={sz} value={String(sz)}>
                          {sz}px
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-secondary/30 p-3.5">
                <div>
                  <div className="text-xs font-medium text-foreground">
                    Enable Monaco Word Wrap
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    Wrap long lines automatically inside the Coding Studio editor.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={editorWordWrap}
                  onChange={(e) =>
                    setValue("editorWordWrap", e.target.checked, {
                      shouldDirty: true,
                    })
                  }
                  className="h-4 w-4 accent-violet-600"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    prefs.resetPreferences();
                    reset({
                      targetRole: "Software Engineer",
                      targetLevel: "Mid-Level",
                      defaultLanguage: "Java",
                      editorFontSize: 13,
                      editorWordWrap: true,
                    });
                    toast.info("Preferences reset to defaults");
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </Button>
                <Button type="submit" disabled={!isDirty}>
                  <Save className="h-4 w-4" />
                  Save Preferences
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Keyboard Shortcuts Reference */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Keyboard className="h-4 w-4 text-primary" />
            Keyboard Shortcuts
          </CardTitle>
          <CardDescription>
            Navigate and execute actions without leaving the keyboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SHORTCUTS.map((sc) => (
            <div
              key={sc.keys}
              className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/25 p-3"
            >
              <span className="text-xs text-muted-foreground">{sc.desc}</span>
              <kbd className="shrink-0 rounded border border-border bg-background px-2 py-1 font-mono text-[11px] font-medium text-foreground">
                {sc.keys}
              </kbd>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

