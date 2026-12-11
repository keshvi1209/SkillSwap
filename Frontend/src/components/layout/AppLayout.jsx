import { useEffect, useRef, useSyncExternalStore } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  AdjustmentsHorizontalIcon,
  ArrowRightStartOnRectangleIcon,
  EyeIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import { AppShell, useAppShellMobile } from "@astryxdesign/core/AppShell";
import { Button } from "@astryxdesign/core/Button";
import { useAuth } from "../../context/AuthContext";
import { connectSocket, disconnectSocket } from "../socket/socketService";
import { useNotify } from "../../lib/notify";
import { chatPath } from "../../lib/navigation";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";
import { useNavSummary } from "./useNavSummary";

// Astryx's "md" width point: below it the side panel becomes a drawer.
const MOBILE_QUERY = "(max-width: 767.98px)";
const subscribe = (onChange) => {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};
const useIsMobile = () => useSyncExternalStore(subscribe, () => window.matchMedia(MOBILE_QUERY).matches);

/**
 * Phones: the side panel slides in as a modal drawer. AppShell keeps the open
 * state (MobileNavToggle drives it); this renders the panel itself, since
 * Astryx's own drawer adds a header and frame of its own. Closes on the
 * backdrop, Escape, the panel's close button, or when the page changes.
 */
function SidebarDrawer({ render }) {
  const { isMobile, isMobileNavOpen, closeMobileNav, mobileNavId } = useAppShellMobile();
  const { key: locationKey } = useLocation();
  const dialogRef = useRef(null);
  const closeRef = useRef(closeMobileNav);
  const isOpen = isMobile && isMobileNavOpen;

  useEffect(() => {
    closeRef.current = closeMobileNav;
  });

  // Any navigation (a link, a menu item, a search) closes the drawer.
  useEffect(() => {
    closeRef.current();
  }, [locationKey]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  if (!isMobile) return null;

  return (
    <dialog
      ref={dialogRef}
      id={mobileNavId}
      aria-label="Menu"
      // The panel fills the dialog, so a click on the dialog itself is the backdrop.
      onClick={(event) => event.target === event.currentTarget && closeMobileNav()}
      onCancel={(event) => {
        event.preventDefault();
        closeMobileNav();
      }}
      onClose={() => isMobileNavOpen && closeMobileNav()}
      className="m-0 h-dvh max-h-none w-[300px] max-w-[85vw] -translate-x-full bg-transparent p-0 transition-[translate,overlay,display] transition-discrete duration-300 ease-out backdrop:bg-black/50 open:translate-x-0 motion-reduce:transition-none starting:open:-translate-x-full"
    >
      {render(closeMobileNav)}
    </dialog>
  );
}

/**
 * Frame for every signed-in page: the header (search and "New"), the side panel
 * (a drawer on phones) and live message alerts.
 * Renders the matched route, or `children` when used directly (the signed-in 404 page).
 */
export default function AppLayout({ children }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const notify = useNotify();
  const summary = useNavSummary(user?.id);
  const isMobile = useIsMobile();

  // Live messages: alert unless the person is already looking at that conversation.
  useEffect(() => {
    if (!user?.email) return undefined;
    const socket = connectSocket(user.email);
    const onMessage = (data) => {
      const params = new URLSearchParams(window.location.search);
      if (window.location.pathname === "/chat" && params.get("with") === data.fromEmail) return;
      notify.show({
        body: `New message from ${data.fromName}`,
        uniqueID: `message-${data.fromEmail}`,
        endContent: (
          <Button label="Open" size="sm" variant="ghost" onClick={() => navigate(chatPath(data.fromEmail, data.fromName))} />
        ),
      });
    };
    socket.on("receive_message", onMessage);
    return () => socket.off("receive_message", onMessage);
  }, [user?.email, navigate, notify]);

  const handleSignOut = () => {
    disconnectSocket();
    signOut();
    navigate("/", { replace: true });
  };

  const accountItems = [
    { label: "View public profile", icon: EyeIcon, href: `/users/${user?.id}` },
    { label: "Profile settings", icon: UserCircleIcon, href: "/profile" },
    { label: "Availability", icon: AdjustmentsHorizontalIcon, href: "/availability" },
    { type: "divider" },
    { label: "Sign out", icon: ArrowRightStartOnRectangleIcon, variant: "destructive", onClick: handleSignOut },
  ];

  const sidebarProps = { user, summary, accountItems };

  return (
    <AppShell
      // One flat surface: the header, rail and page share the page colour (no raised, rounded page card).
      variant="surface"
      mobileNav={{
        hasToggle: false,
        breakpoint: "md",
        content: <SidebarDrawer render={(onClose) => <AppSidebar {...sidebarProps} onClose={onClose} />} />,
      }}
      topNav={<AppHeader isMobile={isMobile} pending={summary.pending} />}
      sideNav={<AppSidebar {...sidebarProps} />}
    >
      {children ?? <Outlet />}
    </AppShell>
  );
}
