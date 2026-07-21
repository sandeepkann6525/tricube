import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { PageHero } from "@/components/site/SectionHeading";
import { MATERIALS } from "@/lib/site-data";
import { getOwned, triggerDownload, type OwnedMaterial } from "@/lib/materials-library";
import { Download, FileText, ShoppingBag, LogIn } from "lucide-react";

export const Route = createFileRoute("/my-materials")({
  head: () => ({
    meta: [
      { title: "My Materials — TRI CUBE" },
      { name: "description", content: "Your purchased PDF study materials. Download anytime." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MyMaterialsPage,
});

function MyMaterialsPage() {
  const { isAuthenticated } = useAuth();
  const [owned, setOwned] = useState<OwnedMaterial[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) setOwned(getOwned());
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <>
        <PageHero
          eyebrow="Library"
          title={<>My <span className="gold-text">Materials</span></>}
          subtitle="Sign in to see the PDFs you've purchased."
        />
        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="glass mx-auto max-w-md rounded-2xl p-10 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-secondary">
              <LogIn className="h-6 w-6 text-primary" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">Sign in to view your library</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Your purchased materials are tied to your account. Sign in to download them again anytime.
            </p>
            <Link
              to="/auth"
              search={{ redirect: "/my-materials" }}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gradient-gold)] px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Sign in
            </Link>
          </div>
        </section>
      </>
    );
  }

  const items = owned
    .map((o) => ({ owned: o, material: MATERIALS.find((m) => m.slug === o.slug) }))
    .filter((x): x is { owned: OwnedMaterial; material: (typeof MATERIALS)[number] } => Boolean(x.material));

  return (
    <>
      <PageHero
        eyebrow="Library"
        title={<>My <span className="gold-text">Materials</span></>}
        subtitle="Every PDF you've purchased. Re-download anytime, on any device."
      />
      <section className="mx-auto max-w-6xl px-6 py-16">
        {err && (
          <div className="mx-auto mb-6 max-w-md rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-2 text-center text-xs text-destructive">
            {err}
          </div>
        )}
        {items.length === 0 ? (
          <div className="glass mx-auto max-w-md rounded-2xl p-10 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-secondary">
              <ShoppingBag className="h-6 w-6 text-primary" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">Your library is empty</h2>
            <p className="mt-2 text-sm text-muted-foreground">Browse premium PDFs and start building your personal library.</p>
            <Link
              to="/materials"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gradient-gold)] px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Browse materials
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(({ owned: o, material: m }) => (
              <div
                key={m.slug}
                className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)]"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{m.category}</span>
                      <h3 className="text-sm font-semibold leading-snug">{m.title}</h3>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Purchased {new Date(o.purchasedAt).toLocaleDateString()} · {m.pages} pages
                  </p>
                </div>
                <button
                  onClick={async () => {
                    setErr(null);
                    const r = await triggerDownload(m.slug, m.title);
                    if (!r.ok) setErr(r.error);
                  }}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gradient-gold)] px-4 py-2 text-xs font-semibold text-primary-foreground"
                >
                  <Download className="h-3.5 w-3.5" /> Download PDF
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}