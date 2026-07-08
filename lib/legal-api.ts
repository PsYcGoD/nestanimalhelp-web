'use client';

import {
  complaintTemplate,
  feederCaseNotes,
  legalQuickCards,
  legalSections,
  legalSourceLinks,
} from '@/lib/legal-content';
import { isSupabaseConfigured, supabase } from '@/lib/supabase/client';

export type LegalQuickCard = {
  id: string;
  title: string;
  subtitle: string;
  action: string;
};

export type LegalSection = {
  id: string;
  title: string;
  summary: string;
  useWhen: string[];
  lawPoints: string[];
  doNow: string[];
  avoid: string[];
};

export type LegalCaseNote = {
  title: string;
  outcome: string;
  practicalUse: string;
};

export type LegalSourceLink = {
  label: string;
  href: string;
};

export type LegalContent = {
  quickCards: LegalQuickCard[];
  sections: LegalSection[];
  caseNotes: LegalCaseNote[];
  sourceLinks: LegalSourceLink[];
  complaintTemplate: string[];
  source: 'supabase' | 'fallback';
};

export const fallbackLegalContent: LegalContent = {
  quickCards: legalQuickCards,
  sections: legalSections,
  caseNotes: feederCaseNotes,
  sourceLinks: legalSourceLinks,
  complaintTemplate,
  source: 'fallback',
};

function ensureTextArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

export async function loadLegalContent(): Promise<LegalContent> {
  if (!isSupabaseConfigured) return fallbackLegalContent;

  try {
    const [cards, sections, cases, sources, template] = await Promise.all([
      supabase
        .from('legal_quick_cards')
        .select('id,title,subtitle,action_label,sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('legal_sections')
        .select('id,title,summary,use_when,law_points,do_now,avoid,sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('legal_case_notes')
        .select('title,outcome,practical_use,sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('legal_source_links')
        .select('label,href,sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('legal_complaint_template_lines')
        .select('line_text,sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true }),
    ]);

    if (cards.error || sections.error || cases.error || sources.error || template.error) {
      return fallbackLegalContent;
    }

    const loaded: LegalContent = {
      quickCards: (cards.data || []).map((item) => ({
        id: String(item.id),
        title: String(item.title || ''),
        subtitle: String(item.subtitle || ''),
        action: String(item.action_label || 'Open'),
      })),
      sections: (sections.data || []).map((item) => ({
        id: String(item.id),
        title: String(item.title || ''),
        summary: String(item.summary || ''),
        useWhen: ensureTextArray(item.use_when),
        lawPoints: ensureTextArray(item.law_points),
        doNow: ensureTextArray(item.do_now),
        avoid: ensureTextArray(item.avoid),
      })),
      caseNotes: (cases.data || []).map((item) => ({
        title: String(item.title || ''),
        outcome: String(item.outcome || ''),
        practicalUse: String(item.practical_use || ''),
      })),
      sourceLinks: (sources.data || []).map((item) => ({
        label: String(item.label || ''),
        href: String(item.href || ''),
      })),
      complaintTemplate: (template.data || []).map((item) => String(item.line_text || '')),
      source: 'supabase',
    };

    if (!loaded.quickCards.length || !loaded.sections.length) return fallbackLegalContent;
    return loaded;
  } catch (error) {
    console.error('Legal content load failed:', error);
    return fallbackLegalContent;
  }
}
