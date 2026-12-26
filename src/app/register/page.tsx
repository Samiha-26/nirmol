"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { signUp, signIn } from "@/lib/auth-client";
import { clearAuthTokenCache } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters"),
    email: z.string().trim().email("Please enter a valid email address"),
    phone: z
      .string()
      .trim()
      .min(8, "Please enter a valid phone number")
      .max(20, "Phone number is too long"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitting(true);
    try {
      clearAuthTokenCache();
      const result = await signUp.email({
        name: values.name,
        email: values.email.toLowerCase(),
        password: values.password,
        phone: values.phone,
      });

      if (result.error) {
        toast.error(result.error.message || "Registration failed");
        return;
      }

      toast.success("Account created! Welcome to Nirmol.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
    } catch {
      toast.error("Google sign-in is not configured or failed");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f8f5]">
      {/* Top Bar */}
      <header className="border-b border-[#e3e7e2] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#063b27] font-bold text-sm text-[#063b27]">
              N
            </span>
            <span className="text-lg font-bold tracking-tight text-[#161b18]">
              Nirmol
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-wider text-[#5a655e] hover:text-[#063b27]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Center Auth Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-7 sm:p-8">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 rounded-full border border-[#e3e7e2] bg-[#f1f3ef] p-1 text-center text-sm font-semibold">
            <Link
              href="/login"
              className="rounded-full py-2 text-[#5a655e] transition hover:text-[#161b18]"
            >
              Login
            </Link>
            <span className="rounded-full bg-[#063b27] py-2 text-white">
              Register
            </span>
          </div>

          <div className="mt-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#161b18]">
              Create Customer Account
            </h1>
            <p className="mt-1 text-sm text-[#5a655e]">
              Schedule pickups, track live weighing, and view your recycling logs.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Tanvir Ahmed"
                {...register("name")}
                className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] placeholder:text-[#8c9790] focus:border-[#063b27] focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Email Address
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                {...register("email")}
                className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] placeholder:text-[#8c9790] focus:border-[#063b27] focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="+880 1711-000000"
                {...register("phone")}
                className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] placeholder:text-[#8c9790] focus:border-[#063b27] focus:outline-none"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
                  {...register("password")}
                  className="w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#161b18] placeholder:text-[#8c9790] focus:border-[#063b27] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a655e] hover:text-[#161b18] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5a655e]">
                Confirm Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                {...register("confirmPassword")}
                className="mt-1.5 w-full rounded-xl border border-[#d8ddd7] bg-white px-3.5 py-2.5 text-sm text-[#161b18] placeholder:text-[#8c9790] focus:border-[#063b27] focus:outline-none"
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <Button type="submit" size="lg" className="w-full" loading={submitting}>
              Create Account
            </Button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#e3e7e2]" />
            <span className="font-mono text-[11px] uppercase text-[#5a655e]">or</span>
            <div className="h-px flex-1 bg-[#e3e7e2]" />
          </div>

          {/* Google Sign Up */}
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            loading={googleLoading}
            onClick={handleGoogleSignUp}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </Button>
        </Card>
      </main>

      <footer className="border-t border-[#e3e7e2] bg-white px-4 py-4 text-xs text-[#5a655e]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 font-mono sm:flex-row">
          <span>BETTER AUTH · STRIPE VERIFIED · BANGLADESH</span>
          <span>&copy; {new Date().getFullYear()} Nirmol Bangladesh</span>
        </div>
      </footer>
    </div>
  );
}
