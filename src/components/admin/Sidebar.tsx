"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  User,
  Wrench,
  FolderKanban,
  Award,
  Briefcase,
  Link2,
  Mail,
  LogOut,
} from "lucide-react";
import { signOut } from "@/app/admin/actions";

const items = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, ready: true },
  { label: "Profile", href: "/admin/profile", icon: User, ready: true },
  { label: "Skills", href: "/admin/skills", icon: Wrench, ready: true },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban, ready: true },
  { label: "Certificates", href: "/admin/certificates", icon: Award, ready: true },
  { label: "Experience", href: "/admin/experience", icon: Briefcase, ready: true },
  { label: "Social links", href: "/admin/social", icon: Link2, ready: true },
  { label: "Messages", href: "/admin/messages", icon: Mail, ready: true },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="dash-side">
      <div className="dash-brand">
        <span>MP</span> Admin
      </div>

      {items.map(({ label, href, icon: Icon, ready }) =>
        ready ? (
          <Link
            key={href}
            href={href}
            className={`dash-link ${
              pathname === href || (href !== "/admin" && pathname.startsWith(href + "/"))
                ? "active"
                : ""
            }`}
          >
            <Icon size={17} /> {label}
          </Link>
        ) : (
          <div key={href} className="dash-link soon">
            <Icon size={17} /> {label} <small>SOON</small>
          </div>
        )
      )}

      <div className="dash-spacer" />

      <Link href="/" className="dash-link">
        ← View portfolio
      </Link>
      <form action={signOut}>
        <button className="dash-signout">
          <LogOut size={17} /> Sign out
        </button>
      </form>
    </aside>
  );
}
