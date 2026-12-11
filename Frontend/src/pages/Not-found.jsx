import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeftIcon, ArrowRightIcon, HomeIcon } from "@heroicons/react/24/outline";
import { AppPage, ArrowLink } from "../components/brand/AppPage";
import BrandButton from "../components/brand/BrandButton";
import AppLayout from "../components/layout/AppLayout";
import ThemeToggle from "../components/theme/ThemeToggle";
import { useAuth } from "../context/AuthContext";
import LayeredSteps from "./landing/art/LayeredSteps";
import { Logo } from "./landing/sections/Navbar";

const SHORTCUTS = [
  { label: "Requests", to: "/requests" },
  { label: "Messages", to: "/chat" },
  { label: "Schedule", to: "/schedule" },
  { label: "My skills", to: "/app" },
];

/** The picture: a member card with nothing on it, pinned to the board like the landing page's. */
function MissingCard() {
  return (
    <div
      aria-hidden="true"
      className="relative isolate flex min-h-[300px] items-center justify-center overflow-hidden rounded-ls-panel bg-ls-sage px-6 py-12 shadow-ls-panel sm:min-h-[420px]"
    >
      <LayeredSteps className="absolute inset-x-0 bottom-0 -z-10 h-[50%] w-full text-ls-primary" />
      <div className="relative w-full max-w-[340px] -rotate-[3deg] rounded-ls-card border-2 border-dashed border-ls-ink-2/40 bg-ls-card/80 shadow-ls-float backdrop-blur-[2px]">
        <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-ls-primary ring-4 ring-ls-sage" />
        <span className="absolute -end-4 -top-4 rotate-[8deg] rounded-[8px] bg-ls-highlight px-3 py-1.5 font-display text-[22px] font-semibold tracking-[-0.02em] text-ls-on-highlight shadow-ls-float">
          404
        </span>
        <div className="px-5 pb-4 pt-5">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-ls-ink-2/40 font-display text-[18px] font-semibold text-ls-ink-2">
              ?
            </span>
            <div>
              <p className="font-semibold leading-tight text-ls-ink">This page</p>
              <p className="mt-0.5 text-[13px] text-ls-ink-2">Last seen: nowhere</p>
            </div>
          </div>
          <dl className="mt-4 grid gap-1.5">
            <div className="flex items-baseline gap-3">
              <dt className="w-[6.5rem] shrink-0 text-[13px] text-ls-ink-2">Teaches</dt>
              <dd className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ls-ink">Nothing, sadly</dd>
            </div>
            <div className="flex items-baseline gap-3">
              <dt className="w-[6.5rem] shrink-0 text-[13px] text-ls-ink-2">Wants to learn</dt>
              <dd className="text-[15px] text-ls-ink">Where it went</dd>
            </div>
          </dl>
        </div>
        <div className="flex border-t-2 border-dashed border-ls-line">
          {["Mon", "Wed", "Fri"].map((day) => (
            <span
              key={day}
              className="flex-1 border-s border-dashed border-ls-line py-2.5 text-center text-[12.5px] text-ls-ink-2/60 line-through first:border-s-0"
            >
              {day}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Message({ signedIn }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // React Router numbers in-app history entries; 0 means this tab arrived here directly.
  const canGoBack = (window.history.state?.idx ?? 0) > 0;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
      <div className="flex flex-col">
        <p className="text-[14px] font-semibold uppercase tracking-[0.08em] text-ls-primary">Error 404</p>
        <h1 className="mt-3 font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-ls-ink">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-ls-ink-2">
          The link may be old or mistyped, or the page has moved.
        </p>
        <p className="mt-3 text-[14.5px] text-ls-ink-2">
          You tried{" "}
          <code className="break-all rounded-[6px] bg-ls-mist px-1.5 py-0.5 font-mono text-[13.5px] text-ls-ink">
            {pathname}
          </code>
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          {signedIn ? (
            <>
              <BrandButton to="/" size="lg" icon={HomeIcon}>
                Go to Discover
              </BrandButton>
              {canGoBack && (
                <BrandButton variant="secondary" size="lg" icon={ArrowLeftIcon} onClick={() => navigate(-1)}>
                  Go back
                </BrandButton>
              )}
            </>
          ) : (
            <>
              <BrandButton to="/" size="lg" iconEnd={ArrowRightIcon}>
                Go to the home page
              </BrandButton>
              <BrandButton to="/login" variant="secondary" size="lg">
                Sign in
              </BrandButton>
            </>
          )}
        </div>

        {signedIn && (
          <nav aria-label="Or jump to" className="mt-10 border-t border-ls-line pt-6">
            <p className="text-[14px] font-semibold text-ls-ink">Or jump to</p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
              {SHORTCUTS.map(({ label, to }) => (
                <li key={to}>
                  <ArrowLink to={to}>{label}</ArrowLink>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      <MissingCard />
    </div>
  );
}

/**
 * Any address that matches no page. Signed in, it opens inside the app so the
 * side panel is still there; signed out, it stands alone with the logo.
 */
export default function NotFound() {
  const { user } = useAuth();

  if (user) {
    return (
      <AppLayout>
        <AppPage className="min-h-full justify-center">
          <Message signedIn />
        </AppPage>
      </AppLayout>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-ls-bg">
      <header className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4 px-5 py-5 sm:px-10">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-5 pb-16 pt-6 sm:px-10">
        <Message signedIn={false} />
      </main>
    </div>
  );
}
