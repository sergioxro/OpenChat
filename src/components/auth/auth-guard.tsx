import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { Loader } from "@/components/prompt-kit/loader";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { ChatSessionProvider } from "@/providers/chat-session-provider";
import { CSPostHogProvider } from "@/providers/posthog-provider";
import { ProfileProvider } from "@/providers/profile-provider";
import { UserProvider } from "@/providers/user-provider";

type AuthGuardProps = {
  children: React.ReactNode;
};

function AppProviders({ children }: AuthGuardProps) {
  return (
    <UserProvider>
      <ProfileProvider>
        <CSPostHogProvider>
          <ChatSessionProvider>
            <Toaster position="top-center" />
            {children}
          </ChatSessionProvider>
        </CSPostHogProvider>
      </ProfileProvider>
    </UserProvider>
  );
}

export function AuthGuard({ children }: AuthGuardProps) {
  return (
    <ThemeProvider>
      <AuthLoading>
        <div className="flex h-dvh items-center justify-center bg-background">
          <Loader size="lg" variant="dots" />
        </div>
      </AuthLoading>

      <Authenticated>
        <AppProviders>{children}</AppProviders>
      </Authenticated>

      <Unauthenticated>
        <AppProviders>{children}</AppProviders>
      </Unauthenticated>
    </ThemeProvider>
  );
}
