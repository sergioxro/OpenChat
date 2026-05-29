import { createFileRoute } from "@tanstack/react-router";
import { LoginRequired } from "@/components/auth/login-required";

export const Route = createFileRoute("/auth/")({
  component: LoginPage,
});

function LoginPage() {
  return <LoginRequired showBackButton={true} />;
}
