import Link from "next/link";

export default function AdminOverviewPage() {
  return (
    <>
      <p className="section-label">ADMIN DASHBOARD</p>
      <h1>Welcome <em>back.</em></h1>
      <p className="dash-sub">
        This is your control room. Anything you save here is stored in your own
        Supabase database. More sections will unlock as we build them.
      </p>
      <div className="dash-cards">
        <div className="dash-card">
          <h3>Profile</h3>
          <p>Your name, title, introduction, about text, photo and resume.</p>
          <Link href="/admin/profile">Open profile →</Link>
        </div>
        <div className="dash-card">
          <h3>Skills, projects and more</h3>
          <p>Skills, projects, certificates, experience and social links come in the next stages.</p>
        </div>
      </div>
    </>
  );
}
