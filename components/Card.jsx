// Glassmorphism card (translucent, blurred, with a diagonal shine). Style is in globals.css (.glass).
export default function Card({ as: Tag = "div", className = "", children, ...props }) {
  return (
    <Tag className={`glass p-6 ${className}`} {...props}>
      {children}
    </Tag>
  );
}
