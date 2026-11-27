// Renders markdown from the chain. Raw HTML is escaped, links to gnoweb
// paths are made absolute, and external links open in a new tab.
import { marked, Renderer } from "marked";
import { GNOWEB_URL } from "../config";

const renderer = new Renderer();
renderer.html = ({ text }) => text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
renderer.link = ({ href, text }) => {
  const safe = /^(https?:|\/|#)/.test(href) ? href : "#";
  const url = safe.startsWith("/") ? GNOWEB_URL + safe : safe;
  return `<a href="${url.replace(/"/g, "%22")}" target="_blank" rel="noreferrer">${text}</a>`;
};

export function Markdown({ source, className = "" }: { source: string; className?: string }) {
  const html = marked.parse(source, { renderer, async: false, gfm: true }) as string;
  return <div className={`md ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
