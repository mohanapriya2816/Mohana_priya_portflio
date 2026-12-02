import type { Metadata } from "next";
import { connection } from "next/server";
import {
  ArrowUpRight, Github, Globe, Instagram, Link2, Linkedin, Mail, Twitter, Youtube,
} from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import PageShell from "@/components/site/PageShell";
import ContactForm from "@/components/site/ContactForm";

type Social = { id: string; platform: string; url: string; sort_order: number | null };

const ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  GitHub: Github,
  LinkedIn: Linkedin,
  Email: Mail,
  "X (Twitter)": Twitter,
  Instagram: Instagram,
  YouTube: Youtube,
  Portfolio: Globe,
  Other: Link2,
};

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch: send a message or find me on social platforms.",
};

async function ContactContent() {
  await connection();

  const supabase = createPublicClient();
  const [profileRes, socialRes] = await Promise.all([
    supabase.from("profile").select("email").eq("id", 1).single(),
    supabase.from("social_links").select("id, platform, url, sort_order"),
  ]);

  const socials = ((socialRes.data ?? []) as Social[]).sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
  const emailLink = socials.find((s) => s.platform === "Email");
  const email =
    (profileRes.data?.email ?? "").trim() ||
    (emailLink ? emailLink.url.replace(/^mailto:/i, "") : "");

  return (
    <>
    <section className="contact-section" style={{ marginTop: 0 }}>
      <div className="shell contact-inner">
        <div>
          <div className="section-label">CONTACT</div>
          <h1 className="page-title">Have an idea?<br /><em>Let&apos;s connect.</em></h1>
          <p>I&apos;m always interested in learning, collaborating and exploring new opportunities.</p>
        </div>
        <div className="contact-links">
          {email && <a href={`mailto:${email}`}><Mail /> {email} <ArrowUpRight /></a>}
          {socials
            .filter((s) => s.platform !== "Email")
            .map((s) => {
              const Icon = ICONS[s.platform] ?? Link2;
              return (
                <a key={s.id} href={s.url} target="_blank" rel="noreferrer">
                  <Icon /> {s.platform} <ArrowUpRight />
                </a>
              );
            })}
        </div>
      </div>
    </section>
      <section className="section shell">
        <div className="section-label">SEND A MESSAGE</div>
        <p className="page-sub">Write to me here and I will reply by email.</p>
        <ContactForm />
      </section>
    </>
  );
}

export default function ContactPage() {
  return <PageShell><ContactContent /></PageShell>;
}
