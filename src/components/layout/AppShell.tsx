import React, { useEffect } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Code2,
  FileUp,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NotificationCenter } from "@/components/shared/NotificationCenter";
import { CommandPalette } from "@/components/shared/CommandPalette";
import { useAuthStore } from "@/stores/useAuthStore";
import { useSessionStore } from "@/stores/useSessionStore";
import { useUIStore } from "@/stores/useUIStore";
import * as api from "@/lib/api-client";
import { cn, getInitials } from "@/lib/utils";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard },
      { to: "/resume", label: "Resume Upload", icon: FileUp },
    ],
  },
  {
    label: "Studio",
    items: [
      { to: "/interview", label: "Interview Session", icon: MessageSquare },
      { to: "/coding", label: "Coding Studio", icon: Code2 },
      { to: "/coach", label: "AI Coach Chat", icon: Sparkles },
    ],
  },
  {
    label: "Insights",
    items: [
      { to: "/report", label: "Reports", icon: BarChart3 },
      { to: "/history", label: "History", icon: History },
    ],
  },
  {
    label: "System",
    items: [{ to: "/settings", label: "Settings", icon: Settings }],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  "/": "Dashboard",
  "/resume": "Resume Upload",
  "/interview": "Interview Session",
  "/coding": "Coding Studio",
  "/coach": "AI Interview Coach",
  "/report": "Performance Report",
  "/history": "Session History",
  "/settings": "Settings & Profile",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, clearAvatarOnError, logout } = useAuthStore();
  const { activeSessionId, sessions, setActiveSession } = useSessionStore();
  const {
    theme,
    toggleTheme,
    sidebarCollapsed,
    toggleSidebar,
    mobileNavOpen,
    setMobileNavOpen,
    setCommandOpen,
  } = useUIStore();

  const activeSession = activeSessionId ? sessions[activeSessionId] : undefined;
  const pageTitle = ROUTE_TITLES[location.pathname] || "Workspace";

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname, setMobileNavOpen]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileNavOpen, setMobileNavOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      setActiveSession("");
      toast.success("Signed out cleanly");
      navigate("/");
    } catch (err) {
      toast.error(api.apiError(err, "auth"));
    }
  };

  const renderSidebarContent = (isMobile = false) => {
    const collapsed = !isMobile && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col">
        {/* Brand */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-border px-4",
            collapsed ? "justify-center px-2" : "justify-between",
          )}
        >
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-md shadow-violet-500/25">
              <Sparkles className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div>
                <div className="font-display text-base font-bold tracking-tight text-foreground">
                  skillpilot<span className="text-primary">.</span>
                </div>
                <div className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                  AI Interview Studio
                </div>
              </div>
            )}
          </button>

          {isMobile ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </Button>
          ) : (
            !collapsed && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={toggleSidebar}
                aria-label="Collapse sidebar"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )
          )}
        </div>

        {/* New Assessment CTA */}
        <div className={cn("p-3", collapsed && "px-2")}>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="icon"
                  className="w-full"
                  onClick={() => navigate("/resume")}
                  aria-label="New assessment"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">New Assessment</TooltipContent>
            </Tooltip>
          ) : (
            <Button
              className="w-full justify-start"
              onClick={() => navigate("/resume")}
            >
              <Plus className="h-4 w-4" />
              New Assessment
            </Button>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <div className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const link = (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "group flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                        collapsed && "justify-center px-0",
                        isActive
                          ? "bg-primary/15 text-foreground shadow-[inset_2px_0_0_hsl(var(--primary))]"
                          : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                    {!collapsed &&
                      item.to === "/interview" &&
                      activeSession && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-emerald-400" />
                      )}
                  </NavLink>
                );

                return collapsed ? (
                  <Tooltip key={item.to}>
                    <TooltipTrigger asChild>{link}</TooltipTrigger>
                    <TooltipContent side="right">{item.label}</TooltipContent>
                  </Tooltip>
                ) : (
                  link
                );
              })}
            </div>
          ))}
        </nav>

        {/* Expand button when collapsed */}
        {collapsed && !isMobile && (
          <div className="flex justify-center border-t border-border py-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={toggleSidebar}
              aria-label="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Active session status card */}
        {!collapsed && activeSession && (
          <div className="mx-3 mb-3 rounded-xl border border-primary/25 bg-primary/5 p-3">
            <div className="flex items-center justify-between text-xs font-medium text-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Active Session
              </span>
              <span className="text-[11px] text-muted-foreground">
                {activeSession.turns.length} Q&amp;A
              </span>
            </div>
            <p className="mt-1 truncate text-[11px] text-muted-foreground">
              {activeSession.fileName || activeSession.sessionId}
            </p>
          </div>
        )}

        {/* User Footer */}

        {/* User Footer */}
        <div className="border-t border-border p-3">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-secondary/70",
                    collapsed && "justify-center",
                  )}
                  aria-label="Account menu"
                >
                  {user.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name || "User"}
                      referrerPolicy="no-referrer"
                      onError={clearAvatarOnError}
                      className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-border"
                    />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-semibold text-white">
                      {getInitials(user.name)}
                    </span>
                  )}

                  {!collapsed && (
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-foreground">
                        {user.name || "Candidate"}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {user.email}
                      </div>
                    </div>
                  )}
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                side={collapsed ? "right" : "top"}
                align="start"
                className="w-60"
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      {user.name || "Candidate"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={() => navigate("/history")}>
                  <History className="h-4 w-4" />
                  Session History
                </DropdownMenuItem>

                <DropdownMenuItem onClick={() => navigate("/report")}>
                  <BarChart3 className="h-4 w-4" />
                  Performance Reports
                </DropdownMenuItem>

                <DropdownMenuItem onClick={() => navigate("/settings")}>
                  <Settings className="h-4 w-4" />
                  Settings &amp; Profile
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-rose-500 focus:text-rose-500"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="secondary"
              size={collapsed ? "icon" : "sm"}
              className="w-full"
              onClick={api.googleLogin}
            >
              <LogIn className="h-4 w-4" />
              {!collapsed && "Sign in with Google"}
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen bg-background text-foreground">
        {/* Desktop Sidebar */}
        <aside
          className={cn(
            "sticky top-0 hidden h-screen shrink-0 border-r border-border bg-card/60 backdrop-blur-xl transition-all duration-200 lg:block",
            sidebarCollapsed ? "w-[68px]" : "w-[256px]",
          )}
        >
          {renderSidebarContent(false)}
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileNavOpen(false)}
                className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 34 }}
                className="fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-card shadow-2xl lg:hidden"
              >
                {renderSidebarContent(true)}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sticky Glass Header */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/80 px-4 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="hidden sm:inline">Workspace</span>
                <ChevronRight className="hidden h-3.5 w-3.5 sm:inline" />
                <span className="font-medium text-foreground">{pageTitle}</span>
              </div>
              {activeSession && (
                <Badge variant="success" className="hidden md:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Session Active
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Command Palette Trigger */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCommandOpen(true)}
                className="hidden h-9 gap-2 px-3 text-xs text-muted-foreground md:inline-flex"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Quick jump...</span>
                <kbd className="ml-2 rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                  Ctrl K
                </kbd>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setCommandOpen(true)}
                aria-label="Search commands"
              >
                <Search className="h-4 w-4" />
              </Button>

              <NotificationCenter />

              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>

              {/* Unified User Profile Menu */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-full p-0.5 ring-1 ring-border transition hover:ring-primary/50"
                      aria-label="Account menu"
                    >
                      {user.picture ? (
                        <img
                          src={user.picture}
                          alt={user.name || "Profile"}
                          referrerPolicy="no-referrer"
                          onError={clearAvatarOnError}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-xs font-semibold text-white">
                          {getInitials(user.name)}
                        </span>
                      )}
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium text-foreground">
                          {user.name || "Candidate"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate("/history")}>
                      <History className="h-4 w-4" />
                      Session History
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/report")}>
                      <BarChart3 className="h-4 w-4" />
                      Performance Reports
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate("/settings")}>
                      <Settings className="h-4 w-4" />
                      Settings &amp; Profile
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-rose-500 focus:text-rose-500"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button size="sm" onClick={api.googleLogin}>
                  <User className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign in</span>
                </Button>
              )}
            </div>
          </header>

          {/* Main Workspace Canvas */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      <CommandPalette />
    </TooltipProvider>
  );
}

