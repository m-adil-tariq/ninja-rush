// Glossy pill button. Renders a Next.js <Link> when `href` is given, otherwise a <button>.
// Styles live in globals.css (.btn and the colour variants).
import Link from "next/link";

const VARIANTS = {
  pink: "",
  purple: "btn-purple",
  aqua: "btn-aqua",
  yellow: "btn-yellow",
  lime: "btn-lime",
};

export default function Button({ href, variant = "pink", shine = false, className = "", children, ...props }) {
  const classes = `btn ${VARIANTS[variant]} ${shine ? "shine" : ""} ${className}`;
  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
