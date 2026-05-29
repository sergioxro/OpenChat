import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthGuard, isPublicAuthPath } from "./auth-guard";

type AuthState = "authenticated" | "unauthenticated" | "loading";

const authState = vi.hoisted(() => ({ value: "unauthenticated" as AuthState }));
const locationState = vi.hoisted(() => ({ pathname: "/" }));
const userState = vi.hoisted(() => ({
	value: {
		isLoading: false,
		user: null as null | { isAnonymous?: boolean },
	},
}));

vi.mock("@tanstack/react-router", () => ({
	useLocation: () => ({ pathname: locationState.pathname }),
}));

vi.mock("convex/react", () => ({
	Authenticated: ({ children }: { children: React.ReactNode }) =>
		authState.value === "authenticated" ? <>{children}</> : null,
	AuthLoading: ({ children }: { children: React.ReactNode }) =>
		authState.value === "loading" ? <>{children}</> : null,
	Unauthenticated: ({ children }: { children: React.ReactNode }) =>
		authState.value === "unauthenticated" ? <>{children}</> : null,
}));

vi.mock("@/components/auth/login-required", () => ({
	LoginRequired: () => <div data-testid="login-required" />,
}));

vi.mock("@/components/prompt-kit/loader", () => ({
	Loader: () => <div data-testid="loader" />,
}));

vi.mock("@/components/theme-provider", () => ({
	ThemeProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/components/ui/sonner", () => ({
	Toaster: () => <div data-testid="toaster" />,
}));

vi.mock("@/providers/chat-session-provider", () => ({
	ChatSessionProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/providers/posthog-provider", () => ({
	CSPostHogProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/providers/profile-provider", () => ({
	ProfileProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/providers/user-provider", () => ({
	UserProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
	useUser: () => userState.value,
}));

function renderAuthGuard() {
	render(
		<AuthGuard>
			<div>App child</div>
		</AuthGuard>,
	);
}

describe("isPublicAuthPath", () => {
	it("allows auth, share, and legal routes to render without the app gate", () => {
		expect(isPublicAuthPath("/auth")).toBe(true);
		expect(isPublicAuthPath("/auth/callback")).toBe(true);
		expect(isPublicAuthPath("/share/chat-1")).toBe(true);
		expect(isPublicAuthPath("/terms")).toBe(true);
		expect(isPublicAuthPath("/privacy")).toBe(true);
		expect(isPublicAuthPath("/security")).toBe(true);
		expect(isPublicAuthPath("/legal")).toBe(true);
	});

	it("protects chat and settings routes", () => {
		expect(isPublicAuthPath("/")).toBe(false);
		expect(isPublicAuthPath("/c/chat-1")).toBe(false);
		expect(isPublicAuthPath("/settings")).toBe(false);
		expect(isPublicAuthPath("/authentic")).toBe(false);
	});
});

describe("AuthGuard", () => {
	beforeEach(() => {
		authState.value = "unauthenticated";
		locationState.pathname = "/";
		userState.value = { isLoading: false, user: null };
	});

	it("shows the login screen before app content on protected routes when logged out", () => {
		renderAuthGuard();

		expect(screen.getByTestId("login-required")).toBeTruthy();
		expect(screen.queryByText("App child")).toBeNull();
	});

	it("keeps public routes available when logged out", () => {
		locationState.pathname = "/auth";

		renderAuthGuard();

		expect(screen.getByText("App child")).toBeTruthy();
		expect(screen.getByTestId("toaster")).toBeTruthy();
		expect(screen.queryByTestId("login-required")).toBeNull();
	});

	it("shows login instead of app content for anonymous sessions on protected routes", () => {
		authState.value = "authenticated";
		userState.value = { isLoading: false, user: { isAnonymous: true } };

		renderAuthGuard();

		expect(screen.getByTestId("login-required")).toBeTruthy();
		expect(screen.queryByText("App child")).toBeNull();
	});

	it("shows login instead of a permanent loader when authenticated user data is missing", () => {
		authState.value = "authenticated";
		userState.value = { isLoading: false, user: null };

		renderAuthGuard();

		expect(screen.getByTestId("login-required")).toBeTruthy();
		expect(screen.queryByTestId("loader")).toBeNull();
		expect(screen.queryByText("App child")).toBeNull();
	});

	it("renders app content for non-anonymous authenticated users", () => {
		authState.value = "authenticated";
		userState.value = { isLoading: false, user: { isAnonymous: false } };

		renderAuthGuard();

		expect(screen.getByText("App child")).toBeTruthy();
		expect(screen.queryByTestId("login-required")).toBeNull();
	});

	it("shows the loader while auth state is loading", () => {
		authState.value = "loading";

		renderAuthGuard();

		expect(screen.getByTestId("loader")).toBeTruthy();
		expect(screen.queryByText("App child")).toBeNull();
	});
});
