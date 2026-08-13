import React from "react";

/* Deterministic colour from name */
const PALETTE = [
  ["bg-blue-100   text-blue-700   border-blue-200",   "bg-blue-600"],
  ["bg-violet-100 text-violet-700 border-violet-200", "bg-violet-600"],
  ["bg-emerald-100 text-emerald-700 border-emerald-200", "bg-emerald-600"],
  ["bg-amber-100  text-amber-700  border-amber-200",  "bg-amber-600"],
  ["bg-rose-100   text-rose-700   border-rose-200",   "bg-rose-600"],
  ["bg-sky-100    text-sky-700    border-sky-200",    "bg-sky-600"],
  ["bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200", "bg-fuchsia-600"],
];

const colorFor = (name = "") => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length][0];
};

const getInitials = (n = "") => {
  if (!n) return "?";
  const parts = n.trim().split(/\s+/);
  return parts.length === 1
    ? parts[0][0].toUpperCase()
    : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const SIZES = {
  xs:  "h-6 w-6 text-[10px]",
  sm:  "h-8 w-8 text-xs",
  md:  "h-10 w-10 text-sm",
  lg:  "h-12 w-12 text-base",
  xl:  "h-16 w-16 text-lg",
};

const Avatar = ({ name = "", src, size = "md", className = "" }) => {
  const sizeClass  = SIZES[size] ?? SIZES.md;
  const colorClass = colorFor(name);

  return (
    <div
      className={[
        "inline-flex items-center justify-center rounded-full overflow-hidden",
        "border font-bold shrink-0 select-none",
        src ? "bg-slate-100 border-slate-200" : colorClass,
        sizeClass,
        className,
      ].join(" ")}
      aria-label={name || "User avatar"}
      title={name}
    >
      {src ? (
        <img src={src} alt={name || "avatar"} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
    </div>
  );
};

export default Avatar;
