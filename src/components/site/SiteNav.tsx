import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import MobileMenu from "./MobileMenu";

export default function SiteNav() {
  return (
    <nav className="nav shell">
      <Link className="brand" href="/"><span>MP</span><b>Portfolio</b></Link>
      <div className="navlinks">
        <Link href="/about">About</Link>
        <Link href="/skills">Skills</Link>
        <Link href="/projects">Projects</Link>
        <Link href="/experience">Experience</Link>
        <Link href="/certificates">Certificates</Link>
        <Link href="/contact">Contact</Link>
      </div>
      <div className="nav-tools">
        <ThemeToggle />
        <Link className="nav-cta" href="/contact">Let&apos;s connect <ArrowUpRight size={15}/></Link>
        <MobileMenu />
      </div>
    </nav>
  );
}
