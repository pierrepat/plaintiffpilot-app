'use server';

import { revalidatePath } from 'next/cache';
import { getViewer } from '@/lib/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { normalizeHex } from '@/lib/branding';

const LOGO_BUCKET = 'agency-logos';
const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/svg+xml': 'svg',
  'image/webp': 'webp',
};

export type BrandingActionState = { ok: boolean; error?: string };

/**
 * Every action here re-resolves the viewer and writes only to *their* agency's
 * row. The agency id is never taken from the form — so nothing a user can post
 * lets them rebrand someone else's tenant.
 */
async function requireAgencyId(): Promise<string | { error: string }> {
  const viewer = await getViewer();
  if (!viewer) return { error: 'Your session has expired. Please sign in again.' };
  if (viewer.role !== 'agency') {
    return { error: 'Branding is managed at the agency level.' };
  }
  return viewer.agency.id;
}

export async function saveBranding(
  _prev: BrandingActionState,
  formData: FormData,
): Promise<BrandingActionState> {
  const agencyId = await requireAgencyId();
  if (typeof agencyId !== 'string') return { ok: false, error: agencyId.error };

  const rawName = String(formData.get('display_name') ?? '').trim();
  const rawColor = String(formData.get('accent_color') ?? '').trim();

  if (rawName.length > 60) {
    return { ok: false, error: 'Display name must be 60 characters or fewer.' };
  }

  // Empty color clears back to the default; any provided value must be valid hex.
  const accent = rawColor ? normalizeHex(rawColor) : null;
  if (rawColor && !accent) {
    return { ok: false, error: 'Enter a colour as a hex value, e.g. #1D4ED8.' };
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from('agencies')
    .update({ display_name: rawName || null, accent_color: accent })
    .eq('id', agencyId);

  if (error) {
    console.error('[settings] saveBranding failed', error);
    return { ok: false, error: 'Could not save. Please try again.' };
  }

  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function uploadLogo(
  _prev: BrandingActionState,
  formData: FormData,
): Promise<BrandingActionState> {
  const agencyId = await requireAgencyId();
  if (typeof agencyId !== 'string') return { ok: false, error: agencyId.error };

  const file = formData.get('logo');
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'Choose a logo image to upload.' };
  }
  if (file.size > MAX_LOGO_BYTES) {
    return { ok: false, error: 'Logo must be under 2 MB.' };
  }
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return { ok: false, error: 'Use a PNG, JPG, SVG, or WebP image.' };
  }

  const admin = createSupabaseAdminClient();

  // Ensure the public bucket exists. Idempotent: a "already exists" error is
  // the success case on every run after the first.
  const { error: bucketError } = await admin.storage.createBucket(LOGO_BUCKET, {
    public: true,
    fileSizeLimit: MAX_LOGO_BYTES,
  });
  if (bucketError && !/exists/i.test(bucketError.message)) {
    console.error('[settings] createBucket failed', bucketError);
    return { ok: false, error: 'Storage isn’t ready. Please try again.' };
  }

  // A path unique per upload busts any CDN cache of a previous logo.
  const path = `${agencyId}/logo-${Date.now()}.${ext}`;
  const { error: uploadError } = await admin.storage
    .from(LOGO_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: true });

  if (uploadError) {
    console.error('[settings] logo upload failed', uploadError);
    return { ok: false, error: 'Upload failed. Please try again.' };
  }

  const {
    data: { publicUrl },
  } = admin.storage.from(LOGO_BUCKET).getPublicUrl(path);

  const { error: saveError } = await admin
    .from('agencies')
    .update({ logo_url: publicUrl })
    .eq('id', agencyId);

  if (saveError) {
    console.error('[settings] saving logo_url failed', saveError);
    return { ok: false, error: 'Uploaded, but couldn’t save. Please try again.' };
  }

  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function removeLogo(): Promise<BrandingActionState> {
  const agencyId = await requireAgencyId();
  if (typeof agencyId !== 'string') return { ok: false, error: agencyId.error };

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from('agencies')
    .update({ logo_url: null })
    .eq('id', agencyId);

  if (error) {
    console.error('[settings] removeLogo failed', error);
    return { ok: false, error: 'Could not remove the logo. Please try again.' };
  }

  revalidatePath('/', 'layout');
  return { ok: true };
}
