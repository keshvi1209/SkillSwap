import { Link } from "react-router-dom";
import { ArrowUpIcon } from "@heroicons/react/24/outline";
import { footer } from "../content";
import { Container } from "../ui";
import { Logo } from "./Navbar";

// No tailwind-merge here, so the text size is added per use rather than overridden.
const linkClass = "rounded-[4px] text-ls-ink-2 transition-colors duration-200 ease-ls hover:text-ls-ink";

function FooterLink({ link }) {
  return link.to ? (
    <Link to={link.to} className={`${linkClass} text-[15px]`}>
      {link.label}
    </Link>
  ) : (
    <a href={link.href} className={`${linkClass} text-[15px]`}>
      {link.label}
    </a>
  );
}

/**
 * Site footer: brand and one-line promise, three link columns, then copyright and
 * "back to top". Deliberately quiet, with no motion.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-ls-line bg-ls-bg">
      <Container className="grid gap-12 pb-10 pt-16 lg:grid-cols-12 lg:gap-8 lg:pt-20">
        <div className="lg:col-span-5">
          <Logo />
          <p className="mt-4 max-w-[30ch] text-[15px] leading-relaxed text-ls-ink-2">{footer.tagline}</p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:col-span-7">
          {footer.columns.map((column) => (
            <div key={column.id}>
              <p id={`footer-${column.id}`} className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ls-ink">
                {column.title}
              </p>
              <ul aria-labelledby={`footer-${column.id}`} className="mt-4 flex flex-col gap-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink link={link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-ls-line pt-8 lg:col-span-12">
          <p className="text-sm text-ls-ink-2">© {year} SkillSwap</p>
          <a href="#main" className={`group inline-flex items-center gap-1.5 ${linkClass} text-sm`}>
            {footer.backToTop}
            <ArrowUpIcon
              aria-hidden="true"
              className="size-4 transition-transform duration-200 ease-ls group-hover:-translate-y-0.5"
              strokeWidth={2}
            />
          </a>
        </div>
      </Container>
    </footer>
  );
}
