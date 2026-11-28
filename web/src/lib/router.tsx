// A small path router for a static site under a base path (GitHub Pages
// serves the app at /cellar-ctf/). Every route also exists as a real HTML
// file after the prerender step, so deep links and refreshes work.
import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from "react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

/** routePath returns the current path relative to the base, e.g. "/challenges/label". */
export function routePath(): string {
  let p = window.location.pathname;
  if (p.startsWith(BASE)) p = p.slice(BASE.length);
  p = p.replace(/\/index\.html$/, "").replace(/\/+$/, "");
  return p || "/";
}

/** href builds a link to a route, keeping the query (network overrides). */
export function href(to: string): string {
  const [path, fragment] = to.split("#");
  return BASE + (path || "/") + window.location.search + (fragment ? `#${fragment}` : "");
}

export function navigate(to: string) {
  window.history.pushState(null, "", href(to));
  window.dispatchEvent(new PopStateEvent("popstate"));
  const fragment = to.split("#")[1];
  if (fragment) setTimeout(() => document.getElementById(fragment)?.scrollIntoView(), 50);
  else window.scrollTo(0, 0);
}

/** legacyHash maps the old #/ routes to paths, so shared links keep working. */
function legacyHash(): string | null {
  const h = window.location.hash;
  if (!h.startsWith("#/")) return null;
  const [head, arg] = h.slice(2).split("/");
  const map: Record<string, string> = {
    "": "/",
    c: `/challenges/${arg ?? ""}`,
    p: `/players/${arg ?? ""}`,
    board: "/leaderboard",
    guide: "/learn",
    author: "/author",
  };
  return map[head] ?? "/";
}

export function useRoute(): string[] {
  const [path, setPath] = useState(routePath);
  useEffect(() => {
    const redirectLegacy = () => {
      const legacy = legacyHash();
      if (legacy) window.history.replaceState(null, "", href(legacy.replace(/\/$/, "") || "/"));
      setPath(routePath());
    };
    redirectLegacy();
    const on = () => setPath(routePath());
    window.addEventListener("popstate", on);
    window.addEventListener("hashchange", redirectLegacy);
    return () => {
      window.removeEventListener("popstate", on);
      window.removeEventListener("hashchange", redirectLegacy);
    };
  }, []);
  return path.split("/").filter(Boolean);
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/** Link navigates without a reload; modified clicks still open new tabs. */
export function Link({ to, onClick, ...rest }: LinkProps) {
  function click(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to);
  }
  return <a href={href(to)} onClick={click} {...rest} />;
}

/** useTitle sets the document title for a page. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Cellar` : "Cellar: a capture-the-flag wargame for Gno";
  }, [title]);
}
