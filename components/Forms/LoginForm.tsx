"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronUp, Loader2, Mail, Lock } from "lucide-react";
import Button from "@/components/UI/Button";
import api from "@/lib/api";
import { MOCK_LOGIN_ACCOUNTS, saveAuth } from "@/lib/auth";
import { useStore } from "@/store/useStore";
import googleIcon from "@/public/google.svg";

export default function LoginForm() {

  const setData = useStore(state => state.setData);
  const getData = useStore(state => state.getData);

  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDemoMenuOpen, setIsDemoMenuOpen] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setIsLoading(true);
    setError("");

    try {
      const res = await api.post<any>("/auth/signin", { email, password });
      if (res.success) {
        res.user.roleId = res.roleId;
        setData("user", res.user);
        saveAuth(res.token, res.user);
        
        // Redirect based on role
        if (res.user.role === "teacher") {
          router.push("/teacher");
        } else if (res.user.role === "student") {
          router.push("/student");
        } else {
          router.push("/admin");
        }
      }
    } catch (err: any) {
      setError(err.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 border border-primary/5 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-primary">Welcome Back</h1>
        <p className="text-primary/60">Log in to your EduSense account</p>
      </div>

      <div className="fixed bottom-5 right-5 z-50">
        <div className="relative flex justify-end">
          {isDemoMenuOpen && (
            <div className="absolute bottom-14 right-0 w-70 rounded-2xl border border-primary/10 bg-white shadow-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-primary/10 bg-primary/5">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary/40">Test login</p>
                <p className="text-sm font-semibold text-primary">Choose a user to autofill</p>
              </div>

              <div className="p-2 space-y-2">
                {MOCK_LOGIN_ACCOUNTS.map((account) => (
                  <button
                    key={account.label}
                    type="button"
                    onClick={() => {
                      setEmail(account.user.email);
                      setPassword(account.password);
                      setIsDemoMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-xl border border-primary/10 px-3 py-3 text-left hover:bg-secondary/5 hover:border-secondary/30 transition"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-primary truncate">{account.label}</p>
                      <p className="text-xs text-primary/50 truncate">{account.user.email}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-primary/5 px-2.5 py-1 text-[11px] font-semibold text-primary/50">
                      use
                    </span>
                  </button>
                ))}
              </div>

              <div className="px-4 py-3 border-t border-primary/10 bg-primary/5">
                <p className="text-[11px] text-primary/45">Password: demo123 for every demo user</p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsDemoMenuOpen((open) => !open)}
            className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-secondary/30 hover:shadow-xl hover:shadow-secondary/40 transition"
          >
            <span>Test login</span>
            <ChevronUp className={`h-4 w-4 transition-transform ${isDemoMenuOpen ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      <form onSubmit={handleLogin} className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-primary/70 ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary/40" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-background border border-primary/10 rounded-2xl py-3 pl-11 pr-4 text-primary focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all placeholder:text-primary/30"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-primary/70 ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary/40" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-background border border-primary/10 rounded-2xl py-3 pl-11 pr-4 text-primary focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all placeholder:text-primary/30"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium">
            {error}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          className="w-full h-12 text-base font-bold"
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="animate-spin" size={18} />
              <span>Logging in...</span>
            </div>
          ) : (
            "Login"
          )}
        </Button>

        <div className="relative flex items-center gap-3">
          <div className="flex-1 h-px bg-primary/10" />
          <span className="text-xs font-semibold text-primary/30 uppercase tracking-widest">or</span>
          <div className="flex-1 h-px bg-primary/10" />
        </div>
        
        <Button
          variant="outline"
          type="button"
          className="w-full h-12 text-base font-bold flex items-center justify-center gap-2"
        >
          <Image src={googleIcon} alt="Google" className="w-5 h-5" />
          Continue with Google
        </Button>

      </form>

      <div className="text-center">
        <p className="text-sm text-primary/60">
          Don't have an account?{" "}
          <button
            onClick={() => router.push("/signup")}
            className="text-secondary font-bold hover:underline"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}
