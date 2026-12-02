"use client";

import { useState, useTransition } from "react";
import {
  ACCENTS,
  BASE_THEMES,
  BODY_FONT_OPTIONS,
  DECOR_LEVELS,
  EXTRA_THEMES,
  TEXT_SIZES,
  fontStack,
  type ThemeDefinition,
} from "@/lib/theme/catalog";
import { appearanceAttributes, type Appearance } from "@/lib/theme/preferences";
import { saveAppearanceAction } from "@/lib/theme/actions";
import { useToast } from "@/components/ui/toast";
import { useSerialQueue } from "@/components/data/use-serial-queue";
import { IconCheck, IconMoon, IconSun } from "@/components/icons";

function applyToDocument(a: Appearance) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(appearanceAttributes(a))) root.setAttribute(k, v);
}

function ThemePreview({ theme, dark }: { theme: ThemeDefinition; dark: boolean }) {
  const p = theme.palettes[dark ? "dark" : "light"];
  const s = theme.shape;
  return (
    <div
      aria-hidden="true"
      style={{
        background: p.bg,
        color: p.ink,
        padding: 14,
        display: "grid",
        gap: 8,
        borderBottom: `1px solid ${p.line}`,
        minHeight: 132,
      }}
    >
      <div
        style={{
          fontFamily: fontStack(theme.fonts.display),
          fontSize: 22,
          fontWeight: s.headingWeight,
          textTransform: s.headingCase === "uppercase" ? "uppercase" : "none",
          fontVariant: s.headingCase === "small-caps" ? "small-caps" : "normal",
          letterSpacing: s.headingTracking,
          lineHeight: 1.1,
        }}
      >
        Hoje
      </div>
      <div
        style={{
          background: p.surface,
          border: `${s.borderWidth} solid ${p.line}`,
          borderRadius: s.radiusMd,
          padding: "8px 10px",
          fontFamily: fontStack(theme.fonts.body),
          fontSize: 13,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ width: 12, height: 12, borderRadius: 3, border: `1.5px solid ${p.accent}` }} />
        <span>Revisar orçamento</span>
      </div>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <span
          style={{
            background: p.accent,
            color: p.onAccent,
            borderRadius: s.radiusButton,
            padding: "4px 12px",
            fontSize: 12,
            fontWeight: 600,
            fontFamily: fontStack(theme.fonts.body),
          }}
        >
          Salvar
        </span>
        <span style={{ height: 1, flex: 1, background: p.ornament, opacity: 0.6 }} />
        <span style={{ width: 8, height: 8, transform: "rotate(45deg)", border: `1px solid ${p.ornament}` }} />
      </div>
    </div>
  );
}

export function AppearanceEditor({ initial }: { initial: Appearance }) {
  const [value, setValue] = useState<Appearance>(initial);
  const [pending, startTransition] = useTransition();
  const toast = useToast();
  const enqueue = useSerialQueue();
  const prefersDark =
    value.mode === "dark" ||
    (value.mode === "auto" && typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);

  function update(patch: Partial<Appearance>) {
    const previous = value;
    const next = { ...value, ...patch };
    setValue(next);
    applyToDocument(next);
    startTransition(async () => {
      const res = await enqueue(() => saveAppearanceAction(next));
      if (!res.ok) {
        toast.show(res.message, { tone: "error" });
        if (res.message.startsWith("Preferência") || res.message.startsWith("Sua sessão")) {
          setValue(previous);
          applyToDocument(previous);
        }
      } else {
        toast.show("Aparência salva");
      }
    });
  }

  return (
    <div className="stack" style={{ ["--gap" as string]: "1.5rem" }} aria-busy={pending}>
      <section className="card stack" aria-labelledby="ap-temas">
        <div className="row-between">
          <h2 id="ap-temas" className="card-title">
            Tema
          </h2>
          <span className="chip chip-accent">4 temas incluídos</span>
        </div>
        <p className="muted">Trocar de tema muda só a aparência. Seus dados continuam exatamente iguais.</p>
        <div className="grid-auto" style={{ ["--min" as string]: "220px" }} role="radiogroup" aria-label="Tema">
          {BASE_THEMES.map((t) => {
            const selected = value.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => update({ theme: t.id })}
                className="theme-preview"
                data-testid={`tema-${t.id}`}
                style={{
                  padding: 0,
                  cursor: "pointer",
                  textAlign: "left",
                  background: "var(--c-surface)",
                  outline: selected ? "2px solid var(--c-accent)" : "none",
                  outlineOffset: 2,
                }}
              >
                <ThemePreview theme={t} dark={Boolean(prefersDark)} />
                <div style={{ padding: "10px 12px", display: "grid", gap: 2 }}>
                  <span className="row-between" style={{ fontWeight: 700 }}>
                    {t.name}
                    {selected ? <IconCheck width={18} height={18} style={{ color: "var(--c-accent)" }} /> : null}
                  </span>
                  <span className="muted" style={{ fontSize: "0.82rem" }}>
                    {t.tagline}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card stack" aria-labelledby="ap-modo">
        <h2 id="ap-modo" className="card-title">
          Claro ou escuro
        </h2>
        <div className="segmented" role="group" aria-label="Modo de cor">
          {(
            [
              ["light", "Claro"],
              ["dark", "Escuro"],
              ["auto", "Automático"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={value.mode === id} onClick={() => update({ mode: id })}>
              {id === "light" ? <IconSun width={16} height={16} /> : id === "dark" ? <IconMoon width={16} height={16} /> : null}
              <span style={{ marginLeft: id === "auto" ? 0 : 6 }}>{label}</span>
            </button>
          ))}
        </div>
        <p className="muted" style={{ fontSize: "0.88rem" }}>
          Automático acompanha a configuração do seu aparelho.
        </p>
      </section>

      <section className="card stack" aria-labelledby="ap-cor">
        <h2 id="ap-cor" className="card-title">
          Cor principal
        </h2>
        <div className="row" role="radiogroup" aria-label="Cor principal" style={{ ["--gap" as string]: "0.6rem" }}>
          <button
            type="button"
            role="radio"
            aria-checked={value.accent === "theme"}
            className="btn btn-sm"
            onClick={() => update({ accent: "theme" })}
            style={value.accent === "theme" ? { borderColor: "var(--c-accent)", color: "var(--c-accent)" } : undefined}
          >
            Padrão do tema
          </button>
          {ACCENTS.map((a) => {
            const selected = value.accent === a.id;
            const color = prefersDark ? a.dark.accent : a.light.accent;
            return (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={a.name}
                title={a.name}
                onClick={() => update({ accent: a.id })}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  border: "2px solid var(--c-surface)",
                  background: color,
                  boxShadow: selected ? "0 0 0 3px var(--c-ink)" : "0 0 0 1px var(--c-line-strong)",
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                  color: prefersDark ? a.dark.onAccent : a.light.onAccent,
                }}
              >
                {selected ? <IconCheck width={18} height={18} /> : null}
              </button>
            );
          })}
        </div>
      </section>

      <div className="form-grid">
        <section className="card stack" aria-labelledby="ap-fonte">
          <h2 id="ap-fonte" className="card-title">
            Fonte do texto
          </h2>
          <div className="stack" role="radiogroup" aria-label="Fonte do texto" style={{ ["--gap" as string]: "0.25rem" }}>
            {BODY_FONT_OPTIONS.map((f) => (
              <label key={f.id} className="check" style={{ alignItems: "flex-start", minHeight: 0, padding: "6px 0" }}>
                <input
                  type="radio"
                  name="font"
                  checked={value.font === f.id}
                  onChange={() => update({ font: f.id })}
                  style={{ marginTop: 4 }}
                />
                <span style={{ display: "grid" }}>
                  <span style={{ fontWeight: 600, fontFamily: f.id === "theme" ? "var(--font-theme-body)" : fontStack(f.id) }}>
                    {f.name}
                  </span>
                  <span className="muted" style={{ fontSize: "0.82rem" }}>
                    {f.hint}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>

        <section className="card stack" aria-labelledby="ap-tamanho">
          <h2 id="ap-tamanho" className="card-title">
            Tamanho do texto
          </h2>
          <div className="segmented" role="group" aria-label="Tamanho do texto">
            {TEXT_SIZES.map((s) => (
              <button key={s.id} type="button" aria-pressed={value.textSize === s.id} onClick={() => update({ textSize: s.id })}>
                {s.name}
              </button>
            ))}
          </div>
          <p className="muted" style={{ fontSize: "0.88rem" }}>
            O zoom e o tamanho de fonte do seu aparelho continuam valendo.
          </p>

          <h2 id="ap-decor" className="card-title" style={{ marginTop: "0.5rem" }}>
            Decoração
          </h2>
          <div className="stack" role="radiogroup" aria-labelledby="ap-decor" style={{ ["--gap" as string]: "0.25rem" }}>
            {DECOR_LEVELS.map((d) => (
              <label key={d.id} className="check" style={{ alignItems: "flex-start", minHeight: 0, padding: "6px 0" }}>
                <input
                  type="radio"
                  name="decor"
                  checked={value.decor === d.id}
                  onChange={() => update({ decor: d.id })}
                  style={{ marginTop: 4 }}
                />
                <span style={{ display: "grid" }}>
                  <span style={{ fontWeight: 600 }}>{d.name}</span>
                  <span className="muted" style={{ fontSize: "0.82rem" }}>
                    {d.hint}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>
      </div>

      <section className="card stack" aria-labelledby="ap-loja">
        <div className="row-between">
          <h2 id="ap-loja" className="card-title">
            Loja de temas
          </h2>
          <span className="chip">Em preparação</span>
        </div>
        {EXTRA_THEMES.length === 0 ? (
          <p className="muted">
            Temas extras serão vendidos individualmente no futuro. Ainda não há temas extras publicados, preços ou
            compras disponíveis — os quatro temas acima já estão incluídos no seu acesso.
          </p>
        ) : null}
      </section>
    </div>
  );
}
