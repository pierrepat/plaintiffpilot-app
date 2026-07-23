/** Shapes mirroring the intake engine's Supabase schema (see schema.sql there). */

export type LeadStatus =
  | 'new'
  | 'in_progress'
  | 'qualified'
  | 'call_requested'
  | 'escalated'
  | 'disqualified'
  | 'opted_out'
  | 'chase_exhausted';

export interface Firm {
  id: string;
  name: string;
  states_served: string[];
  booking_link: string | null;
  intake_phone: string | null;
  public_phone: string | null;
  twilio_number: string | null;
  tone_notes: string | null;
  emoji_allowed: boolean;
  timezone: string;
  status: string;
  agency_id: string | null;
  created_at: string;
}

export interface Agency {
  id: string;
  name: string;
  /** White-label overrides. Null until the agency sets a brand. */
  display_name: string | null;
  logo_url: string | null;
  accent_color: string | null;
  created_at: string;
}

export interface Lead {
  id: string;
  firm_id: string | null;
  phone: string;
  first_name: string | null;
  source: string | null;
  consent_captured_at: string | null;
  status: LeadStatus;
  state: string | null;
  accident_description: string | null;
  accident_date: string | null;
  tags: string[];
  first_touch_at: string | null;
  touch_count: number;
  next_touch_at: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  lead_id: string;
  direction: 'inbound' | 'outbound';
  body: string | null;
  twilio_sid: string | null;
  created_at: string;
}

/** Who the logged-in user is and what they're allowed to see. */
export type Viewer =
  | { role: 'firm'; userId: string; email: string; fullName: string | null; firm: Firm }
  | {
      role: 'agency';
      userId: string;
      email: string;
      fullName: string | null;
      agency: Agency;
      firms: Firm[];
      activeFirm: Firm | null;
    };

/** The firms a viewer may read, regardless of role. */
export function viewerFirms(viewer: Viewer): Firm[] {
  return viewer.role === 'firm' ? [viewer.firm] : viewer.firms;
}

/** The firm currently in focus, or null if an agency has no firms yet. */
export function activeFirm(viewer: Viewer): Firm | null {
  return viewer.role === 'firm' ? viewer.firm : viewer.activeFirm;
}
