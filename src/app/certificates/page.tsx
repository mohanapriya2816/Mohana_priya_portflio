import type { Metadata } from "next";
import { connection } from "next/server";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { createPublicClient } from "@/lib/supabase/public";
import PageShell from "@/components/site/PageShell";
import { fmt, isPdf } from "@/lib/site";

type Cert = {
  id: string;
  title: string;
  issuer: string | null;
  issued_on: string | null;
  file_url: string | null;
  verification_url: string | null;
};

export const metadata: Metadata = {
  title: "Certificates",
  description: "Certificates and learning milestones.",
};

async function CertificatesContent() {
  await connection();

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("certificates")
    .select("id, title, issuer, issued_on, file_url, verification_url")
    .order("issued_on", { ascending: false, nullsFirst: false });
  const certs = (data ?? []) as Cert[];

  return (
    <section className="section shell">
      <div className="section-label">CERTIFICATES</div>
      <h1 className="page-title">Every milestone<br /><em>counts.</em></h1>
      <p className="page-sub">Courses and milestones from my learning journey.</p>

      {certs.length > 0 ? (
        <div className="about-grid">
          {certs.map((c) => (
            <div className="info-card" key={c.id}>
              <span className="card-index">
                {[c.issuer, fmt(c.issued_on)].filter(Boolean).join(" · ").toUpperCase() || "CERTIFICATE"}
              </span>
              <h3>{c.title}</h3>
              {c.file_url && !isPdf(c.file_url) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.file_url} alt={c.title} style={{ width: "100%", borderRadius: 10, margin: "10px 0" }} />
              )}
              <p>
                {c.file_url && (
                  <a className="card-link" href={c.file_url} target="_blank" rel="noreferrer">View certificate <ArrowUpRight size={14} /></a>
                )}
                {c.file_url && c.verification_url && " · "}
                {c.verification_url && (
                  <a className="card-link" href={c.verification_url} target="_blank" rel="noreferrer">Verify <ArrowUpRight size={14} /></a>
                )}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-gallery"><Sparkles /><div><b>Your learning journey will show here.</b><span>Certificates will appear after you add them in the admin area.</span></div></div>
      )}
    </section>
  );
}

export default function CertificatesPage() {
  return <PageShell><CertificatesContent /></PageShell>;
}
