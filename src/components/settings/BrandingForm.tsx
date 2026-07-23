'use client';

import { useActionState, useEffect, useState, useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { saveBranding, uploadLogo, removeLogo, type BrandingActionState } from '@/app/(app)/settings/actions';
import { accentOnNavy, normalizeHex } from '@/lib/branding';

const INITIAL: BrandingActionState = { ok: false };

/**
 * Agency branding controls with a live sidebar preview.
 *
 * Manual controls are the real path here — logo upload and a colour you type or
 * pick. A "match from my website" assist comes later; a solid, predictable
 * foundation first, so the white-label never looks half-applied.
 */
export default function BrandingForm({
  initialName,
  initialColor,
  initialLogoUrl,
  fallbackName,
}: {
  initialName: string;
  initialColor: string;
  initialLogoUrl: string | null;
  /** The agency's plain name, shown as the preview label when no display name is set. */
  fallbackName: string;
}) {
  const router = useRouter();
  const [saveState, saveAction, saving] = useActionState(saveBranding, INITIAL);
  const [logoState, logoAction, uploading] = useActionState(uploadLogo, INITIAL);
  const [removing, startRemove] = useTransition();

  // Local state drives the preview live, before anything is saved.
  const [name, setName] = useState(initialName);
  const [color, setColor] = useState(initialColor || '#ffcc33');

  // A successful upload changes server-owned data (the logo URL) — pull it so
  // the preview and the sidebar reflect it without a manual reload.
  useEffect(() => {
    if (logoState.ok) router.refresh();
  }, [logoState.ok, router]);

  const previewLabel = name.trim() || fallbackName;
  const previewAccent = accentOnNavy(normalizeHex(color) ?? '#ffcc33');

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {/* ── Controls ── */}
      <div className="space-y-6">
        {/* Logo */}
        <section className="rounded-xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-ink-900">Logo</h2>
          <p className="mt-1 text-[13px] text-ink-600">
            Shown in the sidebar and on invites. PNG, JPG, SVG, or WebP, under 2&nbsp;MB. A wide
            logo works best.
          </p>

          <div className="mt-4 flex items-center gap-4">
            <div className="flex h-14 w-40 items-center justify-center rounded-lg border border-line bg-navy-800 px-3">
              {initialLogoUrl ? (
                <Image
                  src={initialLogoUrl}
                  alt="Current logo"
                  width={140}
                  height={28}
                  className="h-8 w-auto max-w-full object-contain"
                  unoptimized
                />
              ) : (
                <span className="text-xs text-white/40">No logo yet</span>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <form action={logoAction} className="flex items-center gap-2">
                <label className="cursor-pointer rounded-lg border border-line px-3 py-1.5 text-[13px] font-medium text-ink-900 transition-colors hover:bg-canvas">
                  Choose file…
                  <input
                    type="file"
                    name="logo"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    className="sr-only"
                    onChange={(event) => event.currentTarget.form?.requestSubmit()}
                  />
                </label>
                {uploading && <span className="text-[13px] text-ink-400">Uploading…</span>}
              </form>

              {initialLogoUrl && (
                <button
                  type="button"
                  disabled={removing}
                  onClick={() =>
                    startRemove(async () => {
                      await removeLogo();
                      router.refresh();
                    })
                  }
                  className="text-left text-[12.5px] text-ink-400 underline underline-offset-2 hover:text-alert disabled:opacity-60"
                >
                  {removing ? 'Removing…' : 'Remove logo'}
                </button>
              )}
            </div>
          </div>

          {logoState.error && <FieldError>{logoState.error}</FieldError>}
        </section>

        {/* Name + colour */}
        <form action={saveAction} className="rounded-xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-ink-900">Name &amp; colour</h2>

          <div className="mt-4 space-y-5">
            <div>
              <label htmlFor="display_name" className="mb-1.5 block text-[13px] font-medium text-ink-900">
                Display name
              </label>
              <input
                id="display_name"
                name="display_name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={60}
                placeholder={fallbackName}
                className="w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[15px] text-ink-900 outline-none transition-colors focus:border-navy-600"
              />
              <p className="mt-1.5 text-[12px] text-ink-400">
                Used as the wordmark when no logo is set.
              </p>
            </div>

            <div>
              <label htmlFor="accent_color" className="mb-1.5 block text-[13px] font-medium text-ink-900">
                Accent colour
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  aria-label="Pick accent colour"
                  value={normalizeHex(color) ?? '#ffcc33'}
                  onChange={(event) => setColor(event.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-line bg-surface p-1"
                />
                <input
                  id="accent_color"
                  name="accent_color"
                  value={color}
                  onChange={(event) => setColor(event.target.value)}
                  placeholder="#1D4ED8"
                  className="tnum w-36 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[15px] text-ink-900 outline-none transition-colors focus:border-navy-600"
                />
              </div>
              <p className="mt-1.5 text-[12px] text-ink-400">
                Highlights the active menu item. A very dark colour falls back to gold so it stays
                visible on the navy sidebar.
              </p>
            </div>
          </div>

          {saveState.error && <FieldError>{saveState.error}</FieldError>}
          {saveState.ok && !saving && (
            <p className="mt-4 text-[13px] font-medium text-ok">Saved.</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="mt-5 rounded-lg bg-navy-800 px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-navy-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>

      {/* ── Live preview ── */}
      <div className="lg:sticky lg:top-20 lg:self-start">
        <p className="mb-2 text-[12px] font-medium uppercase tracking-wide text-ink-400">Preview</p>
        <div className="overflow-hidden rounded-xl border border-line">
          <div className="flex flex-col bg-navy-800">
            <div className="flex h-14 items-center px-5">
              {initialLogoUrl ? (
                <Image
                  src={initialLogoUrl}
                  alt={previewLabel}
                  width={140}
                  height={28}
                  className="h-7 w-auto max-w-[160px] object-contain"
                  unoptimized
                />
              ) : (
                <span className="inline-flex items-baseline gap-1.5 text-[15px] font-semibold tracking-tight text-white">
                  {previewLabel}
                  <span
                    className="mb-[1px] inline-block h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: previewAccent }}
                  />
                </span>
              )}
            </div>
            <div className="space-y-0.5 px-3 pb-4">
              <div className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold text-white">
                <span className="h-4 w-4 rounded-[3px]" style={{ backgroundColor: previewAccent }} />
                Dashboard
              </div>
              {['Conversations', 'Settings'].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-white/60"
                >
                  <span className="h-4 w-4 rounded-[3px] bg-white/20" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="mt-2 text-[12px] leading-relaxed text-ink-400">
          This is what your firms see. Text messages still go out under each firm&rsquo;s own name.
        </p>
      </div>
    </div>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="mt-4 rounded-lg border border-alert/30 bg-alert-bg px-3.5 py-2.5 text-[13px] text-alert">
      {children}
    </p>
  );
}
