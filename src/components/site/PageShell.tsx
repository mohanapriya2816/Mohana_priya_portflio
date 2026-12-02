import { Suspense } from "react";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import "./site.css";

export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <main>
      <SiteNav />
      <div className="subpage">
        <Suspense
          fallback={
            <div className="shell">
              <p className="sub-loading">Loading...</p>
            </div>
          }
        >
          {children}
        </Suspense>
      </div>
      <Suspense fallback={null}>
        <SiteFooter />
      </Suspense>
    </main>
  );
}
