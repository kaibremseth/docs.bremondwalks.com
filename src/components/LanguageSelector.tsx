import { Languages } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LANGUAGES, useT, type LanguageCode } from "@/i18n/LanguageProvider";

export function LanguageSelector() {
  const { lang, setLang, t } = useT();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs text-cream hover:border-primary/40 transition-colors"
          aria-label={t("top.language")}
        >
          <Languages className="h-3.5 w-3.5" />
          <span className="uppercase tracking-wider">{lang}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="glass-strong border-border/60 bg-ink/95 text-cream min-w-[10rem]"
      >
        {(Object.entries(LANGUAGES) as [LanguageCode, string][]).map(([code, label]) => (
          <DropdownMenuItem
            key={code}
            onClick={() => setLang(code)}
            className={`cursor-pointer ${
              code === lang ? "text-primary" : "text-cream/90"
            } focus:bg-primary/10 focus:text-primary`}
          >
            <span className="uppercase tracking-wider text-[10px] w-6">{code}</span>
            <span className="text-sm">{label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
