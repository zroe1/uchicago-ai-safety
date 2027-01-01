// The one link arrow used across the site (styles in globals.css, "Link arrows").
// → stays on this site; ↗ (external) leaves it, usually in a new tab.
export default function Arrow({ external = false }) {
  return (
    <span className={external ? "arrow arrow-ext" : "arrow"} aria-hidden="true">
      {external ? "↗" : "→"}
    </span>
  );
}
