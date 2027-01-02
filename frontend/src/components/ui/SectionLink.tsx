import type { ReactNode } from "react";

// HashRouter owns the URL fragment on Pages. Move focus within the current route.
export function SectionLink({ id, className, children }: { id: string; className: string; children: ReactNode }) {
  return <a href={"#" + id} className={className} onClick={(event) => {
    event.preventDefault();
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "start" });
  }}>{children}</a>;
}
