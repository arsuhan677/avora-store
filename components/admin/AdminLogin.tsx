"use client";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import {
  ArrowRight,
  Coffee,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function AdminLoginPage() {
  const router = useRouter();
  const { signIn, signUp, isLoading: authLoading, user, isAdmin, isStaff } = useAuth();
  const { data: s, isLoading: storeLoading } = useStoreSettings();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      if (isAdmin || isStaff) {
        router.replace("/admin");
      } else {
        router.replace("/");
      }
    }
  }, [user, isAdmin, isStaff, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isRegistering) {
      if (password !== confirmPassword) {
        toast.error("Passwords do not match");
        return;
      }

      if (password.length < 6) {
        toast.error("Password must be at least 6 characters");
        return;
      }

      setIsSubmitting(true);
      const { error } = await signUp(email, password);

      if (error) {
        toast.error(error.message);
        setIsSubmitting(false);
        return;
      }

      const { createClient } = await import("@/utils/supabase/client");
      const supabaseClient = createClient();
      const { data: { session } } = await supabaseClient.auth.getSession();

      if (session?.user) {
        toast.success("Account created successfully!");
        router.push("/");
      } else {
        toast.success("Account created! Please check your email to verify your account.");
        setPassword("");
        setConfirmPassword("");
        setIsRegistering(false);
      }
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(true);

    const { error } = await signIn(email, password);

    if (error) {
      toast.error(error.message);
      setIsSubmitting(false);
      return;
    }

    // Check user role to redirect appropriately
    const { createClient } = await import("@/utils/supabase/client");
    const supabaseClient = createClient();
    const { data: { session } } = await supabaseClient.auth.getSession();
    
    let redirectPath = "/";
    if (session?.user) {
      const { data: roles, error: roleError } = await supabaseClient
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id);

      if (roleError) {
        toast.error(`Unable to verify your account role: ${roleError.message}`);
        setIsSubmitting(false);
        return;
      }

      if (roles?.some(({ role }) => ["admin", "manager", "order_handler"].includes(role))) {
        redirectPath = "/admin";
      }
    }

    toast.success("Welcome back!");
    router.push(redirectPath);
  };

  const isLoading = authLoading || storeLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <div className="w-10 h-10 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs text-muted-foreground font-semibold">Loading Secure Portal...</p>
      </div>
    );
  }

  const logoImg = s?.store_logo || "";
  const storeName = s?.store_name || "Store";

  return (
    <main className="min-h-screen bg-brand-cream p-3 sm:p-5 lg:p-8">
      <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-6xl overflow-hidden rounded-3xl border border-brand-forest/10 bg-white shadow-[0_24px_80px_rgba(16,44,36,0.12)] sm:min-h-[calc(100vh-2.5rem)] md:grid-cols-[1.05fr_0.95fr]">
        <aside className="relative hidden overflow-hidden bg-brand-forest md:flex">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85')",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-forest/90 via-brand-forest/65 to-brand-forest/30" />
          <div className="relative z-10 flex w-full flex-col justify-between p-8 text-white lg:p-12 xl:p-14">
            <Link href="/" className="inline-flex w-fit items-center">
              {logoImg ? (
                <span className="relative block h-12 w-16 sm:h-14 sm:w-[84px]">
                  <Image
                    src={logoImg}
                    alt={storeName}
                    fill
                    sizes="84px"
                    className="object-contain"
                  />
                </span>
              ) : (
                <span className="text-lg font-semibold uppercase tracking-[0.18em]">
                  {storeName}
                </span>
              )}
            </Link>

            <div className="max-w-md py-10">
              <p className="mb-5 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-gold-light">
                <Coffee className="h-4 w-4" />
                {isRegistering ? "Make us part of your day" : "A good day starts with coffee"}
              </p>
              <h2 className="text-4xl font-semibold leading-tight tracking-tight lg:text-5xl">
                {isRegistering ? "Join the" : "Welcome back to"}
                <span className="mt-1 block text-brand-gold-light">
                  {storeName}
                </span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-7 text-white/80">
                {isRegistering
                  ? "Create an account to keep your favorite drinks, orders, and account details close at hand."
                  : "Sign in to keep your favorite drinks, orders, and account details close at hand."}
              </p>
            </div>

            <p className="text-sm font-medium text-brand-gold-light">
              Coffee brings us together
            </p>
          </div>
        </aside>

        <section className="flex items-center justify-center px-5 py-10 sm:px-10 md:px-8 lg:px-12">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex justify-center md:hidden">
              <Link href="/" className="inline-flex items-center">
                {logoImg ? (
                  <span className="relative block h-12 w-16">
                    <Image
                      src={logoImg}
                      alt={storeName}
                      fill
                      sizes="64px"
                      className="object-contain"
                    />
                  </span>
                ) : (
                  <span className="text-lg font-semibold uppercase tracking-[0.18em] text-brand-forest">
                    {storeName}
                  </span>
                )}
              </Link>
            </div>

            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold-dark">
                {isRegistering ? "Join our coffee community" : "Welcome back"}
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-forest">
                {isRegistering ? "Create your account" : "Sign in to your account"}
              </h1>
              <p className="mt-2 text-sm leading-6 text-brand-muted">
                {isRegistering
                  ? "Create an account to get started."
                  : "Enter your details to continue."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="account-email"
                  className="text-sm font-semibold text-brand-forest"
                >
                  Email address
                </label>
                <div className="group relative">
                  <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted/70 transition-colors group-focus-within:text-brand-gold-dark" />
                  <input
                    id="account-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 w-full rounded-xl border border-brand-forest/10 bg-brand-cream/45 pl-11 pr-4 text-sm text-brand-forest outline-none transition-all placeholder:text-brand-muted/55 focus:border-brand-gold-dark/50 focus:bg-white focus:ring-4 focus:ring-brand-gold/15"
                    placeholder="name@example.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="account-password"
                  className="text-sm font-semibold text-brand-forest"
                >
                  Password
                </label>
                <div className="group relative">
                  <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted/70 transition-colors group-focus-within:text-brand-gold-dark" />
                  <input
                    id="account-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 w-full rounded-xl border border-brand-forest/10 bg-brand-cream/45 pl-11 pr-12 text-sm text-brand-forest outline-none transition-all placeholder:text-brand-muted/55 focus:border-brand-gold-dark/50 focus:bg-white focus:ring-4 focus:ring-brand-gold/15"
                    placeholder="Enter your password"
                    autoComplete={isRegistering ? "new-password" : "current-password"}
                    required
                    minLength={isRegistering ? 6 : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-brand-muted transition-colors hover:text-brand-forest"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {isRegistering && (
                <div className="space-y-2">
                  <label
                    htmlFor="account-confirm-password"
                    className="text-sm font-semibold text-brand-forest"
                  >
                    Confirm password
                  </label>
                  <div className="group relative">
                    <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted/70 transition-colors group-focus-within:text-brand-gold-dark" />
                    <input
                      id="account-confirm-password"
                      type={showPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-12 w-full rounded-xl border border-brand-forest/10 bg-brand-cream/45 pl-11 pr-4 text-sm text-brand-forest outline-none transition-all placeholder:text-brand-muted/55 focus:border-brand-gold-dark/50 focus:bg-white focus:ring-4 focus:ring-brand-gold/15"
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>
              )}

              <Button
                type="submit"
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-forest font-semibold text-brand-gold-light shadow-sm transition-all hover:-translate-y-0.5 hover:bg-brand-forest-soft hover:shadow-md"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand-gold-light border-t-transparent" />
                    <span>{isRegistering ? "Creating account..." : "Signing in..."}</span>
                  </>
                ) : (
                  <>
                    <span>{isRegistering ? "Create Account" : "Sign In"}</span>
                    {isRegistering ? (
                      <UserPlus className="h-4 w-4" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-brand-muted">
              <ShieldCheck className="h-4 w-4 text-brand-gold-dark" />
              {isRegistering ? "Secure registration" : "Secure sign-in"}
            </div>

            <div className="mt-7 border-t border-brand-forest/10 pt-5 text-center">
              <Link
                href="/"
                className="text-sm font-semibold text-brand-muted transition-colors hover:text-brand-forest"
              >
                ← Back to Storefront
              </Link>
              <p className="mt-5 text-sm text-brand-muted">
                {isRegistering ? "Already have an account? " : "Don’t have an account? "}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegistering(!isRegistering);
                    setConfirmPassword("");
                  }}
                  className="font-bold text-brand-gold-dark transition-colors hover:text-brand-forest"
                >
                  {isRegistering ? "Sign in" : "Register here"}
                </button>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
