import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useJwtAuth } from "@/hooks/useJwtAuth";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Loader2, ShieldCheck, LogIn } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useJwtAuth();

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      const resp = await (
        await import("@/api/client")
      ).default.get("/users/me");

      const role = resp.data.user?.role;
      toast({
        title: "Login Successful ✅",
        description: "Redirecting to your dashboard...",
      });

      if (role === "patient") navigate("/patient-dashboard");
      else if (role === "doctor") navigate("/doctor-dashboard");
      else if (role === "admin") navigate("/admin-dashboard");
      else navigate("/");
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error?.message || "Invalid email or password",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[linear-gradient(180deg,#f8fbff,40%,#e7f1ff)] relative overflow-hidden p-6">

      {/* ✅ Soft floating background shapes */}
      <div className="absolute -top-20 -left-20 h-72 w-72 bg-sky-200/40 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-72 w-72 bg-blue-300/30 rounded-full blur-3xl" />

      {/* ✅ Main login card */}
      <Card className="w-full max-w-md backdrop-blur-xl bg-white/70 border rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.06)] relative z-10">

        <CardHeader className="text-center space-y-2 pt-6">
          <div className="mx-auto h-12 w-12 rounded-xl bg-gradient-to-br from-blue-400 to-sky-500 flex items-center justify-center shadow-md">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>

          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-sky-500 text-transparent bg-clip-text">
            Welcome Back
          </CardTitle>

          <CardDescription className="text-base text-slate-600">
            Sign in to continue your healthcare journey
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5 pb-8">
          <form onSubmit={handleLogin} className="space-y-4">

            {/* ✅ Email */}
            <div className="space-y-1">
              <Label>Email</Label>
              <Input
                type="email"
                required
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11"
              />
            </div>

            {/* ✅ Password */}
            <div className="space-y-1">
              <Label>Password</Label>
              <Input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11"
              />
            </div>

            {/* ✅ Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl text-base bg-gradient-to-r from-blue-500 to-sky-500 hover:opacity-90 shadow-md"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="h-5 w-5 mr-2" />
                  Sign In
                </>
              )}
            </Button>
          </form>

          {/* ✅ Forgot password */}
          <p className="text-center text-sm text-slate-600 hover:text-blue-600 cursor-pointer transition">
            Forgot your password?
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
