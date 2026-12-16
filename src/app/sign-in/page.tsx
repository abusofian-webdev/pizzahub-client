"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pizza } from "lucide-react";
import { toast } from "sonner";

function GoogleLogo() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function SignInPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [googleLoading, setGoogleLoading] = useState<boolean>(false);

  const redirectByRole = (role?: string) => {
    if (role === "admin") {
      router.push("/dashboard/admin");
    } else if (role === "vendor") {
      router.push("/dashboard/vendor");
    } else {
      router.push("/dashboard/customer");
    }
  };

  const handleCredentialSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      const res = await signIn.email({
        email: email.trim(),
        password,
      });

      if (res?.error) {
        toast.error(res.error.message || "Invalid email or password.");
        return;
      }

      const meRes = await api.get("/me");
      const currentUser = meRes.data?.user;

      if (currentUser?.isBlocked) {
        toast.error("Your account is blocked. Please contact support.");
        return;
      }

      await refreshUser();
      toast.success("Signed in successfully!");
      redirectByRole(currentUser?.role);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Failed to sign in.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setGoogleLoading(true);
      const origin =
        typeof window !== "undefined"
          ? window.location.origin
          : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      const res = await signIn.social({
        provider: "google",
        callbackURL: `${origin}/dashboard/customer`,
      });

      if (res?.error) {
        toast.error(res.error.message || "Google sign-in could not be started.");
        setGoogleLoading(false);
        return;
      }

      const oauthUrl =
        (res?.data as { url?: string } | undefined)?.url ||
        (res as { url?: string } | undefined)?.url;

      if (oauthUrl && typeof window !== "undefined") {
        window.location.href = oauthUrl;
        return;
      }

      setGoogleLoading(false);
    } catch {
      toast.error("Google sign-in could not be started.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md border-0 bg-white dark:bg-[#1F1412] shadow-[0_8px_30px_rgba(0,0,0,0.08)] rounded-2xl">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto h-11 w-11 rounded-xl bg-[#D92B2B] text-white flex items-center justify-center shadow-sm">
            <Pizza className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription>
            Sign in to PizzaHub to order pizzas or manage your dashboard
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleCredentialSignIn} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#D92B2B] hover:bg-[#B91C1C] text-white font-semibold"
            >
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </form>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-[#F2E4D5] dark:border-[#33211E]" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-[#1F1412] px-2 text-[#6B5752]">
                Or continue with
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full flex items-center justify-center gap-2.5 border-[#F2E4D5] dark:border-[#33211E] font-medium"
          >
            <GoogleLogo />
            <span>
              {googleLoading ? "Connecting to Google..." : "Continue with Google"}
            </span>
          </Button>
        </CardContent>

        <CardFooter className="justify-center text-sm text-[#6B5752] dark:text-[#C7B2AC]">
          <span>Don&apos;t have an account?</span>
          <Link
            href="/sign-up"
            className="ml-1.5 font-semibold text-[#D92B2B] hover:underline"
          >
            Sign Up
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}