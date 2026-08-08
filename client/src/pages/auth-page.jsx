import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

const API_BASE = import.meta.env.VITE_API_URL || "";

export function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    repeatPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);

  // Reset form state when switching between sign-in and sign-up
  useEffect(() => {
    setForm({ username: "", email: "", password: "", repeatPassword: "" });
    setError("");
    setShowPassword(false);
    setShowRepeatPassword(false);
  }, [mode]);

  const title = useMemo(() => (isSignup ? "Create Your Account" : "Sign In"), [isSignup]);
  const submitLabel = useMemo(() => (isSignup ? "Sign Up" : "Sign In"), [isSignup]);
  const description = useMemo(
    () => "Get started on AlgoVerse and take control of your algorithmic journey today.",
    [],
  );

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const validate = () => {
    if (!form.email.trim()) return "Email is required";
    if (!form.password) return "Password is required";
    if (isSignup) {
      if (!form.username.trim()) return "Username is required";
      if (form.password.length < 8) return "Password must be at least 8 characters long";
      if (form.password !== form.repeatPassword) return "Passwords do not match";
    }
    return "";
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const endpoint = isSignup ? "/api/signup" : "/api/signin";
      const payload = isSignup
        ? { username: form.username, email: form.email, password: form.password }
        : { identifier: form.email, password: form.password };

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data = {};
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        data = await response.json();
      }

      if (!response.ok) {
        setError(data.message || `${submitLabel} failed. Please check your details.`);
        return;
      }

      localStorage.setItem("token", data.token);
      window.dispatchEvent(new Event("auth-changed"));
      navigate("/");
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[1.2fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" value={form.username} onChange={update("username")} placeholder="Enter your username" />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={update("email")} placeholder="name@example.com" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={update("password")}
                  placeholder="At least 8 characters"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center text-slate-500 hover:text-slate-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="repeatPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="repeatPassword"
                    type={showRepeatPassword ? "text" : "password"}
                    value={form.repeatPassword}
                    onChange={update("repeatPassword")}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRepeatPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center text-slate-500 hover:text-slate-700"
                    aria-label={showRepeatPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showRepeatPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <Button className="w-full" disabled={loading}>
              {loading ? "Please wait..." : submitLabel}
            </Button>

            <p className="text-center text-sm text-slate-600">
              {isSignup ? "Already have an account?" : "Need an account?"}{" "}
              <Button asChild variant="secondary" className="h-8 px-3 align-middle">
                <Link to={isSignup ? "/signin" : "/signup"}>{isSignup ? "Sign In" : "Sign Up"}</Link>
              </Button>
            </p>
          </form>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-slate-900 bg-slate-900 text-white">
        <CardHeader>
          <CardTitle className="text-white">AlgoVerse</CardTitle>
          <CardDescription className="text-slate-300">Learn, visualize, and master algorithms step by step.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-slate-200">
          <p>Explore sorting and searching animations.</p>
          <p>Practice with interactive controls.</p>
          <p>Keep backend auth endpoints exactly where they are.</p>
        </CardContent>
      </Card>
    </div>
  );
}
