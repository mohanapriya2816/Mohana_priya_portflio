import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import CertificatesManager from "@/components/admin/CertificatesManager";

export default async function AdminCertificatesPage() {
  await connection();

  const supabase = await createClient();
  const { data } = await supabase
    .from("certificates")
    .select("id, title, issuer, issued_on, file_url, verification_url, featured, sort_order");

  return (
    <>
      <p className="section-label">CERTIFICATES</p>
      <h1>Your <em>certificates.</em></h1>
      <p className="dash-sub">
        Add certificates you have really earned. Upload an image or PDF, and add
        a verification link if the issuer provides one.
      </p>
      <CertificatesManager initial={data ?? []} />
    </>
  );
}
