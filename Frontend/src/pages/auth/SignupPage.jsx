import { startTransition, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckIcon } from "@heroicons/react/24/outline";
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

const MIN_PASSWORD = 8;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Live password length check: grey until long enough, then a green tick. */
function LengthHint({ length }) {
  const ok = length >= MIN_PASSWORD;
  return (
    <span className={ok ? "inline-flex items-center gap-1 font-medium text-ls-primary" : undefined}>
      {ok && <CheckIcon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />}
      At least {MIN_PASSWORD} characters
    </span>
  );
}

export default function SignupPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const formRef = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // One transition for both updates, so the signed-out-only route doesn't bounce to "/" first.
  const finish = (data) => {
    startTransition(() => {
      signIn(data.token);
      navigate(nextStepAfterLogin(data), { replace: true });
    });
  };

  const google = useGoogleSignIn({
    onSuccess: finish,
    onError: (err) => setFormError(err?.response ? errorMessage(err, "Google sign-up failed.") : err.message),
  });

  const field = (name) => ({
    value: form[name],
    error: errors[name],
    onChange: (e) => {
      const { value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
  });

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Enter your name";
    if (!EMAIL.test(form.email.trim())) next.email = "Enter a valid email address, like name@example.com";
    if (form.password.length < MIN_PASSWORD) next.password = `Use at least ${MIN_PASSWORD} characters`;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) {
      requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    setIsLoading(true);
    setFormError("");
    const credentials = { email: form.email.trim(), password: form.password };
    try {
      await api.post("/signup", { name: form.name.trim(), ...credentials });
      // Sign straight in so the next screen is onboarding, not another login form.
      const res = await api.post("/login", credentials);
      finish(res.data);
    } catch (err) {
      setFormError(
        err.response?.status === 400
          ? errorMessage(err, "Check your details and try again.")
          : errorMessage(err, "We couldn't create your account. Please try again."),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthHeading title="Create your account" subtitle="It's free, and setup takes about a minute." />

      {formError && (
        <div className="mt-6">
          <AuthAlert>{formError}</AuthAlert>
        </div>
      )}

      <div className="mt-7">
        <GoogleButton onClick={google.start} isLoading={google.isPending} />
        <p className="mt-2.5 text-center text-[13px] leading-snug text-ls-ink-2">
          Google also lets SkillSwap add Meet links to your sessions.
        </p>
      </div>

      <OrDivider />

      <form ref={formRef} className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        <TextField label="Name" placeholder="Your full name" autoComplete="name" autoFocus {...field("name")} />
        <TextField type="email" label="Email" placeholder="you@example.com" autoComplete="email" {...field("email")} />
        <PasswordField
          autoComplete="new-password"
          hint={<LengthHint length={form.password.length} />}
          {...field("password")}
        />
        <BrandButton type="submit" size="lg" fullWidth isLoading={isLoading} disabled={isLoading} className="mt-2">
          Create account
        </BrandButton>
      </form>

      <p className="mt-8 text-center text-[15px] text-ls-ink-2">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-ls-primary underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
