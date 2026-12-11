import { startTransition, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthAlert from "../../components/auth/AuthAlert";
import GoogleButton from "../../components/auth/GoogleButton";
import PasswordField from "../../components/auth/PasswordField";
import BrandButton from "../../components/brand/BrandButton";
import TextField from "../../components/brand/TextField";
import AuthLayout from "../../components/layout/AuthLayout";
import { useAuth } from "../../context/AuthContext";
import { errorMessage } from "../../lib/notify";
import { nextStepAfterLogin } from "../../lib/session";
import { useGoogleSignIn } from "../../lib/useGoogleSignIn";
import api from "../../services/api";
import { AuthHeading, OrDivider } from "./AuthParts";

// Only follow in-app paths after sign-in.
const safeNext = (value) => (value && value.startsWith("/") && !value.startsWith("//") ? value : "/");

export default function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { signIn } = useAuth();
  const formRef = useRef(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const expired = Boolean(params.get("expired"));

  // One transition for both updates: React Router applies navigation as a transition, so
  // signing in on its own would render first and the signed-out-only route would bounce to "/".
  const finish = (data) => {
    const onboarding = nextStepAfterLogin(data);
    startTransition(() => {
      signIn(data.token);
      navigate(onboarding === "/" ? safeNext(params.get("next")) : onboarding, { replace: true });
    });
  };

  const google = useGoogleSignIn({
    onSuccess: finish,
    onError: (err) => setError(err?.response ? errorMessage(err, "Google sign-in failed.") : err.message),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!email.trim()) next.email = "Enter your email";
    if (!password) next.password = "Enter your password";
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const res = await api.post("/login", { email: email.trim(), password });
      finish(res.data);
    } catch (err) {
      const status = err.response?.status;
      setError(
        status === 401 || status === 404
          ? "That email and password don't match an account."
          : errorMessage(err, "We couldn't sign you in. Please try again."),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthHeading title="Welcome back" subtitle="Sign in to pick up your swaps where you left off." />

      {(error || expired) && (
        <div className="mt-6">
          {error ? (
            <AuthAlert>{error}</AuthAlert>
          ) : (
            <AuthAlert tone="info">You were signed out after a while away. Sign in again to carry on.</AuthAlert>
          )}
        </div>
      )}

      <div className="mt-7">
        <GoogleButton onClick={google.start} isLoading={google.isPending} />
      </div>

      <OrDivider />

      <form ref={formRef} className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <TextField
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((p) => ({ ...p, email: undefined }));
          }}
          error={errors.email}
        />
        <PasswordField
          placeholder="Your password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((p) => ({ ...p, password: undefined }));
          }}
          error={errors.password}
        />
        <BrandButton type="submit" size="lg" fullWidth isLoading={isLoading} disabled={isLoading} className="mt-2">
          Sign in
        </BrandButton>
      </form>

      <p className="mt-8 text-center text-[15px] text-ls-ink-2">
        New to SkillSwap?{" "}
        <Link to="/signup" className="font-semibold text-ls-primary underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
