import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";
import { useLocation } from "@tanstack/react-router";
import { Loader } from "@/components/prompt-kit/loader";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { ChatSessionProvider } from "@/providers/chat-session-provider";
import { CSPostHogProvider } from "@/providers/posthog-provider";
import { ProfileProvider } from "@/providers/profile-provider";
import { useUser, UserProvider } from "@/providers/user-provider";
import { LoginRequired } from "./login-required";

type AuthGuardProps = {
	children: React.ReactNode;
};

const PUBLIC_ROUTE_PREFIXES = ["/auth", "/share", "/terms", "/privacy", "/security", "/legal"] as const;

export function isPublicAuthPath(pathname: string): boolean {
	return PUBLIC_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function AuthGuard({ children }: AuthGuardProps) {
	const { pathname } = useLocation();
	const isPublicRoute = isPublicAuthPath(pathname);

	return (
		<ThemeProvider>
			<AuthLoading>
				<FullPageLoader />
			</AuthLoading>

			<Unauthenticated>
				{isPublicRoute ? (
					<UserProvider>
						<AppProviders>{children}</AppProviders>
					</UserProvider>
				) : (
					<LoginRequired />
				)}
			</Unauthenticated>

			<Authenticated>
				<UserProvider>
					<AuthenticatedGate isPublicRoute={isPublicRoute}>{children}</AuthenticatedGate>
				</UserProvider>
			</Authenticated>
		</ThemeProvider>
	);
}

function AuthenticatedGate({
	children,
	isPublicRoute,
}: {
	children: React.ReactNode;
	isPublicRoute: boolean;
}) {
	const { user, isLoading } = useUser();

	if (isLoading) {
		return <FullPageLoader />;
	}

	if (!user) {
		return isPublicRoute ? <AppProviders>{children}</AppProviders> : <LoginRequired />;
	}

	if (user.isAnonymous && !isPublicRoute) {
		return <LoginRequired />;
	}

	return <AppProviders>{children}</AppProviders>;
}

function AppProviders({ children }: { children: React.ReactNode }) {
	return (
		<ProfileProvider>
			<CSPostHogProvider>
				<ChatSessionProvider>
					<Toaster position="top-center" />
					{children}
				</ChatSessionProvider>
			</CSPostHogProvider>
		</ProfileProvider>
	);
}

function FullPageLoader() {
	return (
		<div className="flex h-dvh items-center justify-center bg-background">
			<Loader size="lg" variant="dots" />
		</div>
	);
}
