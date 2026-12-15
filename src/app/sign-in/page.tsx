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

      if (res.error) {
        toast.error(res.error.message || "Invalid email or password.");
        return;
      }

      // Fetch full user profile including role & isBlocked from backend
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
      await signIn.social({
        provider: "google",
        callbackURL: `${
          process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
        }/dashboard/customer`,
      });
    } catch {
      toast.error("Google sign-in could not be started.");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md border-[#F2E4D5] dark:border-[#33211E] bg-white dark:bg-[#1F1412] shadow-md">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto h-11 w-11 rounded-xl bg-[#D92B2B] text-white flex items-center justify-center">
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
            className="w-full"
          >
            {googleLoading ? "Connecting to Google..." : "Continue with Google"}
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