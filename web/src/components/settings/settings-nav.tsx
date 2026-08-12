import Link from "next/link";

const sections = [
  { id: "profile", label: "Profile" },
  { id: "team", label: "Team" },
  { id: "roles", label: "Roles & Permissions" },
  { id: "integrations", label: "Integrations" },
  { id: "ai", label: "AI" },
  { id: "notifications", label: "Notifications" },
  { id: "security", label: "Security" },
  { id: "appearance", label: "Appearance" },
  { id: "system", label: "System" },
];

export function SettingsNav() {
  return (
    <nav className="flex gap-1 overflow-x-auto lg:sticky lg:top-20 lg:w-48 lg:shrink-0 lg:flex-col lg:overflow-visible">
      {sections.map((s) => (
        <Link
          key={s.id}
          href={`#${s.id}`}
          className="shrink-0 rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-elevated hover:text-foreground"
        >
          {s.label}
        </Link>
      ))}
    </nav>
  );
}
