'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';

type LegalSectionRow = {
  id: string;
  title: string;
  summary: string;
  use_when: string[];
  law_points: string[];
  do_now: string[];
  avoid: string[];
  sort_order: number;
  is_active: boolean;
};

type LegalQuickCardRow = {
  id: string;
  title: string;
  subtitle: string;
  action_label: string;
  sort_order: number;
  is_active: boolean;
};

type LegalCaseRow = {
  id: string;
  title: string;
  outcome: string;
  practical_use: string;
  sort_order: number;
  is_active: boolean;
};

type LegalSourceRow = {
  id: string;
  label: string;
  href: string;
  sort_order: number;
  is_active: boolean;
};

type LegalTemplateRow = {
  id: string;
  line_text: string;
  sort_order: number;
  is_active: boolean;
};

type SectionForm = {
  id: string;
  title: string;
  summary: string;
  useWhen: string;
  lawPoints: string;
  doNow: string;
  avoid: string;
  sortOrder: number;
  isActive: boolean;
};

const emptySectionForm: SectionForm = {
  id: '',
  title: '',
  summary: '',
  useWhen: '',
  lawPoints: '',
  doNow: '',
  avoid: '',
  sortOrder: 10,
  isActive: true,
};

const emptyCaseForm = {
  title: '',
  outcome: '',
  practicalUse: '',
  sortOrder: 10,
  isActive: true,
};

const emptyQuickCardForm = {
  id: '',
  title: '',
  subtitle: '',
  actionLabel: '',
  sortOrder: 10,
  isActive: true,
};

const emptySourceForm = {
  label: '',
  href: '',
  sortOrder: 10,
  isActive: true,
};

const emptyTemplateForm = {
  lineText: '',
  sortOrder: 10,
  isActive: true,
};

function toLines(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function fromLines(value: string[] | null | undefined) {
  return Array.isArray(value) ? value.join('\n') : '';
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export default function AdminLegalPage() {
  const [quickCards, setQuickCards] = useState<LegalQuickCardRow[]>([]);
  const [sections, setSections] = useState<LegalSectionRow[]>([]);
  const [cases, setCases] = useState<LegalCaseRow[]>([]);
  const [sources, setSources] = useState<LegalSourceRow[]>([]);
  const [templateLines, setTemplateLines] = useState<LegalTemplateRow[]>([]);
  const [sectionForm, setSectionForm] = useState<SectionForm>(emptySectionForm);
  const [quickCardForm, setQuickCardForm] = useState(emptyQuickCardForm);
  const [caseForm, setCaseForm] = useState(emptyCaseForm);
  const [sourceForm, setSourceForm] = useState(emptySourceForm);
  const [templateForm, setTemplateForm] = useState(emptyTemplateForm);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editingQuickCardId, setEditingQuickCardId] = useState<string | null>(null);
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [editingSourceId, setEditingSourceId] = useState<string | null>(null);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadLegalContent() {
    setLoading(true);
    setError(null);

    const [quickCardsResult, sectionsResult, casesResult, sourcesResult, templateResult] = await Promise.all([
      supabase.from('legal_quick_cards').select('*').order('sort_order', { ascending: true }),
      supabase.from('legal_sections').select('*').order('sort_order', { ascending: true }),
      supabase.from('legal_case_notes').select('*').order('sort_order', { ascending: true }),
      supabase.from('legal_source_links').select('*').order('sort_order', { ascending: true }),
      supabase.from('legal_complaint_template_lines').select('*').order('sort_order', { ascending: true }),
    ]);

    const firstError = quickCardsResult.error || sectionsResult.error || casesResult.error || sourcesResult.error || templateResult.error;
    if (firstError) {
      setError(`Legal content could not be loaded. ${firstError.message}`);
      setLoading(false);
      return;
    }

    setQuickCards((quickCardsResult.data || []) as LegalQuickCardRow[]);
    setSections((sectionsResult.data || []) as LegalSectionRow[]);
    setCases((casesResult.data || []) as LegalCaseRow[]);
    setSources((sourcesResult.data || []) as LegalSourceRow[]);
    setTemplateLines((templateResult.data || []) as LegalTemplateRow[]);
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadLegalContent();
  }, []);

  function editSection(section: LegalSectionRow) {
    setEditingSectionId(section.id);
    setSectionForm({
      id: section.id,
      title: section.title,
      summary: section.summary,
      useWhen: fromLines(section.use_when),
      lawPoints: fromLines(section.law_points),
      doNow: fromLines(section.do_now),
      avoid: fromLines(section.avoid),
      sortOrder: section.sort_order,
      isActive: section.is_active,
    });
    setMessage(null);
  }

  function resetSectionForm() {
    setEditingSectionId(null);
    setSectionForm(emptySectionForm);
  }

  async function saveSection(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const id = slugify(sectionForm.id || sectionForm.title);
    if (!id) {
      setError('Add a title or URL id for this legal section.');
      setSaving(false);
      return;
    }

    const payload = {
      id,
      title: sectionForm.title,
      summary: sectionForm.summary,
      use_when: toLines(sectionForm.useWhen),
      law_points: toLines(sectionForm.lawPoints),
      do_now: toLines(sectionForm.doNow),
      avoid: toLines(sectionForm.avoid),
      sort_order: Number(sectionForm.sortOrder) || 0,
      is_active: sectionForm.isActive,
    };

    const result = editingSectionId
      ? await supabase.from('legal_sections').update(payload).eq('id', editingSectionId)
      : await supabase.from('legal_sections').insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setMessage(editingSectionId ? 'Legal section updated.' : 'Legal section added.');
    setSaving(false);
    resetSectionForm();
    loadLegalContent();
  }

  async function saveCase(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const payload = {
      title: caseForm.title,
      outcome: caseForm.outcome,
      practical_use: caseForm.practicalUse,
      sort_order: Number(caseForm.sortOrder) || 0,
      is_active: caseForm.isActive,
    };

    const result = editingCaseId
      ? await supabase.from('legal_case_notes').update(payload).eq('id', editingCaseId)
      : await supabase.from('legal_case_notes').insert(payload);

    if (result.error) setError(result.error.message);
    else {
      setMessage(editingCaseId ? 'Case note updated.' : 'Case note added.');
      setCaseForm(emptyCaseForm);
      setEditingCaseId(null);
      loadLegalContent();
    }
    setSaving(false);
  }

  async function saveQuickCard(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const id = slugify(quickCardForm.id || quickCardForm.title);
    if (!id) {
      setError('Add a title or URL id for this quick card.');
      setSaving(false);
      return;
    }

    const payload = {
      id,
      title: quickCardForm.title,
      subtitle: quickCardForm.subtitle,
      action_label: quickCardForm.actionLabel || 'Open',
      sort_order: Number(quickCardForm.sortOrder) || 0,
      is_active: quickCardForm.isActive,
    };

    const result = editingQuickCardId
      ? await supabase.from('legal_quick_cards').update(payload).eq('id', editingQuickCardId)
      : await supabase.from('legal_quick_cards').insert(payload);

    if (result.error) setError(result.error.message);
    else {
      setMessage(editingQuickCardId ? 'Quick card updated.' : 'Quick card added.');
      setQuickCardForm(emptyQuickCardForm);
      setEditingQuickCardId(null);
      loadLegalContent();
    }
    setSaving(false);
  }

  async function saveSource(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const payload = {
      label: sourceForm.label,
      href: sourceForm.href,
      sort_order: Number(sourceForm.sortOrder) || 0,
      is_active: sourceForm.isActive,
    };

    const result = editingSourceId
      ? await supabase.from('legal_source_links').update(payload).eq('id', editingSourceId)
      : await supabase.from('legal_source_links').insert(payload);

    if (result.error) setError(result.error.message);
    else {
      setMessage(editingSourceId ? 'Source link updated.' : 'Source link added.');
      setSourceForm(emptySourceForm);
      setEditingSourceId(null);
      loadLegalContent();
    }
    setSaving(false);
  }

  async function saveTemplateLine(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    const payload = {
      line_text: templateForm.lineText,
      sort_order: Number(templateForm.sortOrder) || 0,
      is_active: templateForm.isActive,
    };

    const result = editingTemplateId
      ? await supabase.from('legal_complaint_template_lines').update(payload).eq('id', editingTemplateId)
      : await supabase.from('legal_complaint_template_lines').insert(payload);

    if (result.error) setError(result.error.message);
    else {
      setMessage(editingTemplateId ? 'Complaint line updated.' : 'Complaint line added.');
      setTemplateForm(emptyTemplateForm);
      setEditingTemplateId(null);
      loadLegalContent();
    }
    setSaving(false);
  }

  async function deleteRow(table: string, id: string, label: string) {
    if (!confirm(`Delete this ${label}?`)) return;
    const { error: deleteError } = await supabase.from(table).delete().eq('id', id);
    if (deleteError) setError(deleteError.message);
    else {
      setMessage(`${label} deleted.`);
      loadLegalContent();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Legal Content API</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-gray-600">
            Update legal guidance, court notes, source links, and complaint text. The public Legal page reads these Supabase records live.
          </p>
        </div>
        <button onClick={loadLegalContent} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50">
          Refresh
        </button>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {message && <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{message}</div>}

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900">{editingSectionId ? 'Edit legal route' : 'Add legal route'}</h3>
          <form onSubmit={saveSection} className="mt-5 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">URL id</label>
                <input value={sectionForm.id} onChange={(event) => setSectionForm({ ...sectionForm, id: event.target.value })} className="w-full rounded-lg border px-4 py-3" placeholder="feeder-harassment" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">Sort order</label>
                <input type="number" value={sectionForm.sortOrder} onChange={(event) => setSectionForm({ ...sectionForm, sortOrder: Number(event.target.value) })} className="w-full rounded-lg border px-4 py-3" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Title</label>
              <input required value={sectionForm.title} onChange={(event) => setSectionForm({ ...sectionForm, title: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">Summary</label>
              <textarea required rows={3} value={sectionForm.summary} onChange={(event) => setSectionForm({ ...sectionForm, summary: event.target.value })} className="w-full rounded-lg border px-4 py-3" />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <TextAreaList label="Use when" value={sectionForm.useWhen} onChange={(value) => setSectionForm({ ...sectionForm, useWhen: value })} />
              <TextAreaList label="Law points" value={sectionForm.lawPoints} onChange={(value) => setSectionForm({ ...sectionForm, lawPoints: value })} />
              <TextAreaList label="What to do now" value={sectionForm.doNow} onChange={(value) => setSectionForm({ ...sectionForm, doNow: value })} />
              <TextAreaList label="Avoid" value={sectionForm.avoid} onChange={(value) => setSectionForm({ ...sectionForm, avoid: value })} />
            </div>
            <label className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-semibold text-gray-700">
              <input type="checkbox" checked={sectionForm.isActive} onChange={(event) => setSectionForm({ ...sectionForm, isActive: event.target.checked })} />
              Show on public Legal page
            </label>
            <div className="flex flex-wrap gap-3">
              <button disabled={saving} className="rounded-lg bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800 disabled:opacity-50">
                {saving ? 'Saving...' : editingSectionId ? 'Update route' : 'Add route'}
              </button>
              {editingSectionId && <button type="button" onClick={resetSectionForm} className="rounded-lg border px-5 py-3 font-bold text-gray-700 hover:bg-gray-50">Cancel</button>}
            </div>
          </form>
        </section>

        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900">Current legal routes</h3>
          <div className="mt-5 space-y-3">
            {loading ? <p className="text-sm text-gray-500">Loading...</p> : sections.map((section) => (
              <article key={section.id} className="rounded-xl border bg-gray-50 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wide text-green-700">#{section.sort_order} / {section.id}</p>
                    <h4 className="mt-1 font-bold text-gray-950">{section.title}</h4>
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-gray-600">{section.summary}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${section.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
                    {section.is_active ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => editSection(section)} className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-700 hover:bg-blue-100">Edit</button>
                  <button onClick={() => deleteRow('legal_sections', section.id, 'legal route')} className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-100">Delete</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <MiniEditor
          title={editingQuickCardId ? 'Edit quick card' : 'Add quick card'}
          onSubmit={saveQuickCard}
          saving={saving}
          submitLabel={editingQuickCardId ? 'Update card' : 'Add card'}
          fields={
            <>
              <Input label="URL id" value={quickCardForm.id} onChange={(value) => setQuickCardForm({ ...quickCardForm, id: value })} />
              <Input label="Title" required value={quickCardForm.title} onChange={(value) => setQuickCardForm({ ...quickCardForm, title: value })} />
              <Textarea label="Subtitle" required rows={3} value={quickCardForm.subtitle} onChange={(value) => setQuickCardForm({ ...quickCardForm, subtitle: value })} />
              <Input label="Action label" required value={quickCardForm.actionLabel} onChange={(value) => setQuickCardForm({ ...quickCardForm, actionLabel: value })} />
              <OrderActive order={quickCardForm.sortOrder} active={quickCardForm.isActive} onOrder={(value) => setQuickCardForm({ ...quickCardForm, sortOrder: value })} onActive={(value) => setQuickCardForm({ ...quickCardForm, isActive: value })} />
            </>
          }
          items={quickCards.map((item) => ({
            id: item.id,
            title: item.title,
            subtitle: item.subtitle,
            active: item.is_active,
            onEdit: () => {
              setEditingQuickCardId(item.id);
              setQuickCardForm({ id: item.id, title: item.title, subtitle: item.subtitle, actionLabel: item.action_label, sortOrder: item.sort_order, isActive: item.is_active });
            },
            onDelete: () => deleteRow('legal_quick_cards', item.id, 'quick card'),
          }))}
        />

        <MiniEditor
          title={editingCaseId ? 'Edit case note' : 'Add case note'}
          onSubmit={saveCase}
          saving={saving}
          submitLabel={editingCaseId ? 'Update case' : 'Add case'}
          fields={
            <>
              <Input label="Title" required value={caseForm.title} onChange={(value) => setCaseForm({ ...caseForm, title: value })} />
              <Textarea label="Outcome" required rows={4} value={caseForm.outcome} onChange={(value) => setCaseForm({ ...caseForm, outcome: value })} />
              <Textarea label="Practical use" required rows={4} value={caseForm.practicalUse} onChange={(value) => setCaseForm({ ...caseForm, practicalUse: value })} />
              <OrderActive order={caseForm.sortOrder} active={caseForm.isActive} onOrder={(value) => setCaseForm({ ...caseForm, sortOrder: value })} onActive={(value) => setCaseForm({ ...caseForm, isActive: value })} />
            </>
          }
          items={cases.map((item) => ({
            id: item.id,
            title: item.title,
            subtitle: item.outcome,
            active: item.is_active,
            onEdit: () => {
              setEditingCaseId(item.id);
              setCaseForm({ title: item.title, outcome: item.outcome, practicalUse: item.practical_use, sortOrder: item.sort_order, isActive: item.is_active });
            },
            onDelete: () => deleteRow('legal_case_notes', item.id, 'case note'),
          }))}
        />

        <MiniEditor
          title={editingSourceId ? 'Edit source link' : 'Add source link'}
          onSubmit={saveSource}
          saving={saving}
          submitLabel={editingSourceId ? 'Update source' : 'Add source'}
          fields={
            <>
              <Input label="Label" required value={sourceForm.label} onChange={(value) => setSourceForm({ ...sourceForm, label: value })} />
              <Input label="URL" required type="url" value={sourceForm.href} onChange={(value) => setSourceForm({ ...sourceForm, href: value })} />
              <OrderActive order={sourceForm.sortOrder} active={sourceForm.isActive} onOrder={(value) => setSourceForm({ ...sourceForm, sortOrder: value })} onActive={(value) => setSourceForm({ ...sourceForm, isActive: value })} />
            </>
          }
          items={sources.map((item) => ({
            id: item.id,
            title: item.label,
            subtitle: item.href,
            active: item.is_active,
            onEdit: () => {
              setEditingSourceId(item.id);
              setSourceForm({ label: item.label, href: item.href, sortOrder: item.sort_order, isActive: item.is_active });
            },
            onDelete: () => deleteRow('legal_source_links', item.id, 'source link'),
          }))}
        />

        <MiniEditor
          title={editingTemplateId ? 'Edit complaint line' : 'Add complaint line'}
          onSubmit={saveTemplateLine}
          saving={saving}
          submitLabel={editingTemplateId ? 'Update line' : 'Add line'}
          fields={
            <>
              <Textarea label="Line text" required rows={5} value={templateForm.lineText} onChange={(value) => setTemplateForm({ ...templateForm, lineText: value })} />
              <OrderActive order={templateForm.sortOrder} active={templateForm.isActive} onOrder={(value) => setTemplateForm({ ...templateForm, sortOrder: value })} onActive={(value) => setTemplateForm({ ...templateForm, isActive: value })} />
            </>
          }
          items={templateLines.map((item) => ({
            id: item.id,
            title: item.line_text,
            subtitle: `Order ${item.sort_order}`,
            active: item.is_active,
            onEdit: () => {
              setEditingTemplateId(item.id);
              setTemplateForm({ lineText: item.line_text, sortOrder: item.sort_order, isActive: item.is_active });
            },
            onDelete: () => deleteRow('legal_complaint_template_lines', item.id, 'complaint line'),
          }))}
        />
      </div>
    </div>
  );
}

function TextAreaList({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-gray-700">{label}</label>
      <textarea rows={6} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-lg border px-4 py-3 text-sm leading-6" placeholder="One point per line" />
    </div>
  );
}

function Input({ label, value, onChange, required, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-gray-700">{label}</label>
      <input required={required} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-lg border px-4 py-3" />
    </div>
  );
}

function Textarea({ label, value, onChange, required, rows }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; rows: number }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-semibold text-gray-700">{label}</label>
      <textarea required={required} rows={rows} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-lg border px-4 py-3 text-sm leading-6" />
    </div>
  );
}

function OrderActive({ order, active, onOrder, onActive }: { order: number; active: boolean; onOrder: (value: number) => void; onActive: (value: boolean) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="mb-1 block text-sm font-semibold text-gray-700">Sort order</label>
        <input type="number" value={order} onChange={(event) => onOrder(Number(event.target.value))} className="w-full rounded-lg border px-4 py-3" />
      </div>
      <label className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-semibold text-gray-700">
        <input type="checkbox" checked={active} onChange={(event) => onActive(event.target.checked)} />
        Active
      </label>
    </div>
  );
}

function MiniEditor({
  title,
  fields,
  items,
  onSubmit,
  saving,
  submitLabel,
}: {
  title: string;
  fields: React.ReactNode;
  items: Array<{ id: string; title: string; subtitle: string; active: boolean; onEdit: () => void; onDelete: () => void }>;
  onSubmit: (event: React.FormEvent) => void;
  saving: boolean;
  submitLabel: string;
}) {
  return (
    <section className="rounded-xl border bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        {fields}
        <button disabled={saving} className="rounded-lg bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800 disabled:opacity-50">
          {saving ? 'Saving...' : submitLabel}
        </button>
      </form>
      <div className="mt-6 space-y-3">
        {items.map((item) => (
          <article key={item.id} className="rounded-xl border bg-gray-50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="line-clamp-2 font-bold leading-6 text-gray-950">{item.title}</h4>
                <p className="mt-1 line-clamp-2 break-words text-sm leading-5 text-gray-600">{item.subtitle}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-1 text-xs font-bold ${item.active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
                {item.active ? 'Live' : 'Hidden'}
              </span>
            </div>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={item.onEdit} className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue-700 hover:bg-blue-100">Edit</button>
              <button type="button" onClick={item.onDelete} className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-100">Delete</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
