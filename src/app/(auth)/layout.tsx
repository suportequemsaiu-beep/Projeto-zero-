import Link from "next/link";
import { BrandMark } from "@/components/icons";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-wrap" id="conteudo">
      <div className="auth-card">
        <Link href="/" className="auth-brand" style={{ textDecoration: "none", color: "inherit" }}>
          <BrandMark />
          <span className="brand-name" style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem" }}>
            Projeto Zero
          </span>
        </Link>
        {children}
      </div>
    </main>
  );
}
