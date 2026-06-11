import Link from "next/link";
import { Megaphone } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2 text-emerald-600">
            <Megaphone className="h-5 w-5" />
            <span className="font-semibold">Voz do POVO - RO</span>
          </div>
          <p className="text-center text-sm text-muted-foreground">
            Plataforma cidadã de Porto Velho - Rondônia. Transparência e participação popular.
          </p>
          <div className="flex gap-4 text-sm">
            <Link href="/transparencia" className="hover:text-emerald-600">Transparência</Link>
            <Link href="/ranking" className="hover:text-emerald-600">Ranking</Link>
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Voz do POVO - RO. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
