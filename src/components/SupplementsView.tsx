import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Clock,
  Printer,
  Search,
  ShieldCheck,
  Utensils,
  X,
} from 'lucide-react';
import { SUPPLEMENTS_CATALOG } from '../data/supplementsCatalog';
import { type Monograph } from '../types/monograph';
import {
  EVIDENCE_GRADE_META,
  SUPPLEMENT_CATEGORY_META,
  SUPPLEMENT_CATEGORY_ORDER,
  type EvidenceGrade,
  type SupplementCategory,
  type SupplementEntry,
} from '../types/supplement';
import { type AppLang } from '../i18n/uiText';

interface SupplementsViewProps {
  lang: AppLang;
  mufradatCatalog: Monograph[];
  onOpenMufrad: (id: string) => void;
  initialActiveId?: string | null;
  onClearInitial?: () => void;
}

const SAVED_KEY = 'supplements_saved_v1';

function loadSaved(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function normText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0300-\u036F\u200C-\u200F]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ىي]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[ةه]/g, 'ہ')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ی')
    .replace(/\s+/g, ' ')
    .trim();
}

export function SupplementsView({
  lang,
  mufradatCatalog,
  onOpenMufrad,
  initialActiveId,
  onClearInitial,
}: SupplementsViewProps) {
  const isUr = lang === 'ur';
  const BackIcon = isUr ? ArrowRight : ArrowLeft;
  const OpenArrow = isUr ? ArrowUpLeft : ArrowUpRight;

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SupplementCategory | 'all'>('all');
  const [selectedGrade, setSelectedGrade] = useState<EvidenceGrade | 'all'>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSaved());
  const [activeId, setActiveId] = useState<string | null>(() => initialActiveId ?? null);

  useEffect(() => {
    if (initialActiveId) {
      setActiveId(initialActiveId);
      onClearInitial?.();
    }
  }, [initialActiveId, onClearInitial]);

  const mufradById = useMemo(() => {
    const map = new Map<string, Monograph>();
    for (const m of mufradatCatalog) map.set(m.id, m);
    return map;
  }, [mufradatCatalog]);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: SUPPLEMENTS_CATALOG.length };
    for (const s of SUPPLEMENTS_CATALOG) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const qn = normText(query);
    return SUPPLEMENTS_CATALOG.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (selectedGrade !== 'all' && item.evidenceGrade !== selectedGrade) return false;
      if (savedOnly && !savedSet.has(item.id)) return false;
      if (!qn) return true;
      const hay = normText(
        [
          item.code,
          item.urduName,
          item.englishName,
          item.summary,
          item.bestForms,
          SUPPLEMENT_CATEGORY_META[item.category].label,
          SUPPLEMENT_CATEGORY_META[item.category].urdu,
          ...item.primaryUses,
          ...item.whoBenefits,
          ...item.foodSources,
          ...(item.ingredients ?? []).flatMap((ing) => [ing.nameUr, ing.nameEn, ing.role ?? '']),
        ]
          .filter(Boolean)
          .join(' ')
      );
      return hay.includes(qn);
    });
  }, [query, selectedCategory, selectedGrade, savedOnly, savedSet]);

  const activeItem: SupplementEntry | null = useMemo(
    () => (activeId ? SUPPLEMENTS_CATALOG.find((x) => x.id === activeId) ?? null : null),
    [activeId]
  );

  // ======================== DETAIL VIEW ========================
  if (activeItem) {
    const catMeta = SUPPLEMENT_CATEGORY_META[activeItem.category];
    const gradeMeta = EVIDENCE_GRADE_META[activeItem.evidenceGrade];
    const isSaved = savedSet.has(activeItem.id);
    const linkedMufradat = (activeItem.linkedMufradIds ?? [])
      .map((id) => mufradById.get(id))
      .filter((m): m is Monograph => Boolean(m));

    return (
      <article className="max-w-4xl mx-auto space-y-6 pb-10">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#D8D1C2] bg-white text-sm font-medium text-[#1C1917] hover:bg-[#F2EFE8] transition-colors cursor-pointer"
          >
            <BackIcon className="w-4 h-4" />
            <span>{isUr ? 'سپلیمنٹس کی فہرست پر واپس' : 'Back to Supplements'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleSave(activeItem.id)}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#1B4332] border-[#1B4332] text-[#FAF8F4]'
                  : 'bg-white border-[#D8D1C2] text-[#1C1917] hover:bg-[#F2EFE8]'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              <span>{isSaved ? (isUr ? 'محفوظ ہے' : 'Saved') : isUr ? 'محفوظ کریں' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#D8D1C2] bg-white text-sm font-medium text-[#1C1917] hover:bg-[#F2EFE8] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{isUr ? 'پرنٹ / PDF' : 'Print'}</span>
            </button>
          </div>
        </div>

        {/* Printed Book Sheet */}
        <div className="bg-white border border-[#C8BFA9] rounded-2xl p-6 sm:p-8 lg:p-10 space-y-8 shadow-sm">
          <div className="hidden print:block text-center border-b border-[#D8D1C2] pb-3 text-xs text-[#57534E]">
            {isUr
              ? 'غذائی سپلیمنٹس (جلد سوم — خزائن المفردات) · تالیف: حکیم عامر حسین عباسی'
              : 'Evidence-Based Food Supplements (Vol. III of Khazain al-Mufradat) · By Hakeem Aamir Hussain Abbasi'}
          </div>

          {/* Header */}
          <header className="space-y-3 border-b-2 border-[#1B4332]/15 pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono-data px-2.5 py-0.5 rounded bg-[#F2EFE8] text-[#1C1917] border border-[#D8D1C2]">
                {activeItem.code}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-[#1B4332]/10 text-[#1B4332] font-medium">
                {isUr ? catMeta.urdu : catMeta.label}
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded border font-medium ${gradeMeta.className}`}>
                <ShieldCheck className="w-3.5 h-3.5" />
                {isUr ? gradeMeta.labelUr : gradeMeta.labelEn}
              </span>
            </div>

            <h1
              className={
                isUr
                  ? 'font-urdu text-3xl sm:text-4xl font-semibold text-[#1B4332] leading-[1.6]'
                  : 'font-display text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-tight'
              }
            >
              {isUr ? activeItem.urduName : activeItem.englishName}
            </h1>

            <p className={isUr ? 'font-latin text-lg text-[#57534E]' : 'font-urdu text-2xl text-[#1B4332]'}>
              {isUr ? activeItem.englishName : activeItem.urduName}
            </p>

            <p className={`text-sm sm:text-base text-[#44403C] ${isUr ? 'leading-[2]' : 'leading-relaxed'}`}>
              {activeItem.summary}
            </p>

            <p className="text-xs text-[#78716C] pt-1">
              {isUr ? gradeMeta.descUr : gradeMeta.descEn}
            </p>
          </header>

          {/* Safety Alert Banner */}
          {activeItem.safetyAlert && (
            <div
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#DC2626]/40 p-4 sm:p-5 flex gap-3 items-start"
            >
              <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-[#991B1B]">
                  {isUr ? 'اہم حفاظتی انتباہ' : 'Important Safety Warning'}
                </h2>
                <p className="text-sm text-[#7F1D1D] leading-relaxed">{activeItem.caution}</p>
              </div>
            </div>
          )}

          {/* Active Ingredients Table (for Combination Formulas) */}
          {activeItem.ingredients && activeItem.ingredients.length > 0 && (
            <section className="space-y-3">
              <h2 className={isUr ? 'font-urdu text-xl font-semibold text-[#1B4332]' : 'font-display text-xl font-semibold text-[#1C1917]'}>
                {isUr ? 'مرکب اجزاء اور ہر جزء کی مقدار' : 'Active Ingredients Breakdown'}
              </h2>
              <div className="overflow-x-auto rounded-xl border border-[#D8D1C2]">
                <table className="w-full text-start border-collapse text-sm">
                  <thead className="bg-[#F2EFE8] text-[#44403C] text-xs">
                    <tr>
                      <th className="py-2.5 px-3.5 text-start font-semibold">{isUr ? 'جزء' : 'Ingredient'}</th>
                      <th className="py-2.5 px-3.5 text-start font-semibold whitespace-nowrap">{isUr ? 'مقدار' : 'Amount'}</th>
                      <th className="py-2.5 px-3.5 text-start font-semibold">{isUr ? 'کردار / فائدہ' : 'Role'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E0D5] bg-white">
                    {activeItem.ingredients.map((ing, idx) => {
                      const linked = ing.linkedMufradId ? mufradById.get(ing.linkedMufradId) : undefined;
                      return (
                        <tr key={`${ing.nameEn}-${idx}`} className="hover:bg-[#FAF8F4]/70">
                          <td className="py-2.5 px-3.5">
                            {linked ? (
                              <button
                                type="button"
                                onClick={() => onOpenMufrad(linked.id)}
                                className="inline-flex items-center gap-1 text-start font-medium text-[#1B4332] hover:underline cursor-pointer"
                              >
                                <span>{isUr ? ing.nameUr : ing.nameEn}</span>
                                <OpenArrow className="w-3 h-3 shrink-0" />
                              </button>
                            ) : (
                              <div className="font-medium text-[#1C1917]">{isUr ? ing.nameUr : ing.nameEn}</div>
                            )}
                            <div className="text-[11px] text-[#78716C]">{isUr ? ing.nameEn : ing.nameUr}</div>
                          </td>
                          <td className="py-2.5 px-3.5 font-mono-data text-xs text-[#1C1917] whitespace-nowrap">
                            {ing.amount}
                          </td>
                          <td className="py-2.5 px-3.5 text-xs text-[#57534E] leading-relaxed">
                            {ing.role || '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Dosing, Best Form & Safety Ceiling Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#FAF8F4] border border-[#D8D1C2] rounded-xl p-4 sm:p-5 space-y-2">
              <h2 className={isUr ? 'font-urdu text-lg font-semibold text-[#1B4332]' : 'font-display text-lg font-semibold text-[#1C1917]'}>
                {isUr ? 'بہترین اور قابلِ جذب قسم' : 'Best Bioavailable Form'}
              </h2>
              <p className="text-sm text-[#44403C] leading-relaxed">{activeItem.bestForms}</p>
            </div>
            <div className="bg-[#FAF8F4] border border-[#D8D1C2] rounded-xl p-4 sm:p-5 space-y-2">
              <h2 className={isUr ? 'font-urdu text-lg font-semibold text-[#1B4332]' : 'font-display text-lg font-semibold text-[#1C1917]'}>
                {isUr ? 'معمولی بالغ مقدارِ خوراک' : 'Typical Adult Dose Range'}
              </h2>
              <p className="text-sm text-[#44403C] leading-relaxed">{activeItem.typicalAdultDose}</p>
            </div>
            <div className="bg-[#FAF8F4] border border-[#D8D1C2] rounded-xl p-4 sm:p-5 space-y-2">
              <h2 className="text-sm font-semibold text-[#92400E] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                {isUr ? 'زیادہ سے زیادہ حفاظتی حد (UL)' : 'Upper Safety Limit (UL)'}
              </h2>
              <p className="text-sm text-[#44403C] leading-relaxed">{activeItem.upperLimit}</p>
            </div>
            <div className="bg-[#FAF8F4] border border-[#D8D1C2] rounded-xl p-4 sm:p-5 space-y-2">
              <h2 className="text-sm font-semibold text-[#1B4332] flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {isUr ? 'استعمال کا وقت اور غذا' : 'Timing & Food Notes'}
              </h2>
              <p className="text-sm text-[#44403C] leading-relaxed">{activeItem.timingWithFood}</p>
            </div>
          </section>

          {/* Primary Evidence-Backed Uses & Who Benefits */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[#E5E0D5]">
            <div className="space-y-2.5">
              <h2 className={isUr ? 'font-urdu text-xl font-semibold text-[#1B4332]' : 'font-display text-xl font-semibold text-[#1C1917]'}>
                {isUr ? 'ثابت شدہ طبی فوائد' : 'Evidence-Backed Uses'}
              </h2>
              <ul className="space-y-1.5 text-sm text-[#44403C] list-disc list-inside leading-relaxed">
                {activeItem.primaryUses.map((u) => (
                  <li key={u}>{u}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className={isUr ? 'font-urdu text-xl font-semibold text-[#1B4332]' : 'font-display text-xl font-semibold text-[#1C1917]'}>
                {isUr ? 'کن افراد کے لیے زیادہ مفید؟' : 'Who Benefits Most'}
              </h2>
              <ul className="space-y-1.5 text-sm text-[#44403C] list-disc list-inside leading-relaxed">
                {activeItem.whoBenefits.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Natural Food Sources */}
          <section className="space-y-3 pt-4 border-t border-[#E5E0D5]">
            <h2 className={`flex items-center gap-2 ${isUr ? 'font-urdu text-xl font-semibold text-[#1B4332]' : 'font-display text-xl font-semibold text-[#1C1917]'}`}>
              <Utensils className="w-4 h-4 text-[#8A5A2B]" />
              <span>{isUr ? 'قدرتی غذائی ذرائع (پہلی ترجیح)' : 'Whole-Food Sources (Food First)'}</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {activeItem.foodSources.map((src) => (
                <span
                  key={src}
                  className="px-3 py-1.5 rounded-lg bg-[#F2EFE8] border border-[#D8D1C2] text-xs sm:text-sm text-[#1C1917]"
                >
                  {src}
                </span>
              ))}
            </div>
          </section>

          {/* Drug Interactions & Caution */}
          <section className="space-y-3 pt-4 border-t border-[#E5E0D5]">
            <h2 className={isUr ? 'font-urdu text-xl font-semibold text-[#1B4332]' : 'font-display text-xl font-semibold text-[#1C1917]'}>
              {isUr ? 'ادویات کے ساتھ تعامل اور احتیاط' : 'Drug Interactions & Clinical Caution'}
            </h2>
            <ul className="space-y-1.5 text-sm text-[#44403C] list-disc list-inside leading-relaxed">
              {activeItem.drugInteractions.map((di) => (
                <li key={di}>{di}</li>
              ))}
            </ul>
            {!activeItem.safetyAlert && (
              <div className="rounded-xl bg-[#FEF9C3]/40 border border-[#CA8A04]/30 p-4 text-sm text-[#713F12] leading-relaxed">
                <strong className="font-semibold">{isUr ? 'احتیاط: ' : 'Caution: '}</strong>
                {activeItem.caution}
              </div>
            )}
            <p className="text-sm text-[#44403C] leading-relaxed">
              <strong className="text-[#1C1917]">{isUr ? 'جدید سائنسی خلاصہ: ' : 'Clinical perspective: '}</strong>
              {activeItem.modernNotes}
            </p>
          </section>

          {/* Linked Mufradat Entries */}
          {linkedMufradat.length > 0 && (
            <section className="space-y-3 pt-4 border-t border-[#E5E0D5]">
              <h2 className={isUr ? 'font-urdu text-lg font-semibold text-[#1B4332]' : 'font-display text-lg font-semibold text-[#1C1917]'}>
                {isUr ? 'خزائن المفردات سے متعلقہ اندراجات' : 'Related Entries in Volume I (Mufradat)'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {linkedMufradat.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onOpenMufrad(m.id)}
                    className="group text-start flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#D8D1C2] bg-[#FAF8F4] hover:border-[#1B4332] hover:bg-white transition-colors cursor-pointer min-h-[54px]"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-[#1C1917] group-hover:text-[#1B4332] truncate">
                        {isUr ? m.urduName : m.englishName}
                      </div>
                      <div className="text-xs text-[#78716C] truncate mt-0.5">
                        {isUr ? m.englishName : m.urduName}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono-data text-[#1B4332] shrink-0">
                      {m.accessionCode}
                      <OpenArrow className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Authoritative Refs */}
          <section className="space-y-2 pt-4 border-t border-[#E5E0D5] text-xs text-[#78716C]">
            <h2 className="font-semibold text-[#1C1917] text-sm">
              {isUr ? 'مستند طبی و غذائی مآخذ' : 'Authoritative Public Health References'}
            </h2>
            <ul className="list-disc list-inside space-y-1">
              {activeItem.authoritativeRefs.map((ref) => (
                <li key={ref}>{ref}</li>
              ))}
            </ul>
            <p className="pt-2 leading-relaxed italic">
              {isUr
                ? 'تنبیہ: غذائی سپلیمنٹس متوازن غذا اور طبی علاج کا متبادل نہیں ہیں۔ حمل، گردوں/جگر کے امراض، یا خون پتلا کرنے والی ادویات کے ساتھ استعمال سے قبل معالج سے مشورہ کریں۔'
                : 'Note: Dietary supplements complement—never replace—whole foods or prescribed medical care. Consult your physician or pharmacist before starting supplements during pregnancy, kidney/liver disease, or medication use.'}
            </p>
          </section>
        </div>
      </article>
    );
  }

  // ======================== CATALOG INDEX VIEW ========================
  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <header className="space-y-2 pb-5 border-b border-[#D8D1C2]">
        <p className="text-xs font-medium text-[#8A5A2B]">
          {isUr
            ? 'جلد سوم · جدید سائنسی غذائی سپلیمنٹس · مرتب: حکیم عامر حسین عباسی'
            : 'Volume III · Evidence-Based Nutrition & Supplements · Compiled by Hakeem Aamir Hussain Abbasi'}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1
              className={
                isUr
                  ? 'font-urdu text-3xl sm:text-4xl font-semibold text-[#1B4332] leading-[1.5]'
                  : 'font-display text-3xl sm:text-4xl font-semibold text-[#1C1917]'
              }
            >
              {isUr ? 'غذائی سپلیمنٹس (تحقیقی رہنما)' : 'Food Supplements (Evidence-Based)'}
            </h1>
            <p className="text-sm text-[#57534E] mt-1 max-w-2xl leading-relaxed">
              {isUr
                ? 'وٹامنز، معدنیات، اومیگا ۳، پروبائیوٹکس، امینو ایسڈز، قلبی و میٹابولک غذائی اجزاء اور ثابت شدہ فنکشنل فوڈز — سائنسی شواہد کی درجہ بندی، مقدارِ خوراک اور حفاظتی حد کے ساتھ۔'
                : 'Clinically studied vitamins, bioavailable minerals, omega-3s, probiotics, amino acids, metabolic nutrients, and proven functional foods — graded by evidence strength with dose ranges, upper limits, and drug interactions.'}
            </p>
          </div>
          <span className="font-mono-data text-xs px-3 py-1.5 rounded-lg bg-[#F2EFE8] border border-[#D8D1C2] text-[#1C1917]">
            {filtered.length} / {SUPPLEMENTS_CATALOG.length}
          </span>
        </div>
      </header>

      {/* Search + Evidence Grade Toggle */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className={`w-4 h-4 text-[#78716C] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
              isUr ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isUr
                ? 'تلاش کریں: وٹامن ڈی، میگنیشیم، اومیگا، پروبائیوٹک، کریٹین، اسپغول…'
                : 'Search Vitamin D, magnesium, omega-3, probiotic, creatine, CoQ10, psyllium…'
            }
            className={`w-full min-h-[46px] rounded-lg bg-white border border-[#C8BFA9] text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#1B4332]/25 focus:border-[#1B4332] ${
              isUr ? 'pr-10 pl-9' : 'pl-10 pr-9'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className={`absolute top-1/2 -translate-y-1/2 p-1.5 text-[#78716C] hover:text-[#1C1917] cursor-pointer ${
                isUr ? 'left-2' : 'right-2'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['all', isUr ? 'تمام شواہد' : 'All Grades'],
              ['strong', isUr ? 'مضبوط شواہد' : 'Strong'],
              ['moderate', isUr ? 'درمیانے' : 'Moderate'],
              ['targeted', isUr ? 'مخصوص کمی' : 'Targeted'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedGrade(key)}
              className={`min-h-[44px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedGrade === key
                  ? 'bg-[#1B4332] border-[#1B4332] text-[#FAF8F4]'
                  : 'bg-white border-[#D8D1C2] text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              savedOnly
                ? 'bg-[#8A5A2B] border-[#8A5A2B] text-[#FAF8F4]'
                : 'bg-white border-[#D8D1C2] text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{isUr ? `محفوظ (${savedIds.length})` : `Saved (${savedIds.length})`}</span>
          </button>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`min-h-[38px] px-3.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#1C1917] border-[#1C1917] text-[#FAF8F4]'
              : 'bg-[#FAF8F4] border-[#D8D1C2] text-[#57534E] hover:border-[#1B4332]'
          }`}
        >
          {isUr ? `تمام اقسام (${categoryCounts.all})` : `All Categories (${categoryCounts.all})`}
        </button>
        {SUPPLEMENT_CATEGORY_ORDER.map((cat) => {
          const meta = SUPPLEMENT_CATEGORY_META[cat];
          const count = categoryCounts[cat] || 0;
          if (count === 0) return null;
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[38px] px-3.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1B4332] border-[#1B4332] text-[#FAF8F4]'
                  : 'bg-white border-[#D8D1C2] text-[#57534E] hover:border-[#1B4332] hover:text-[#1C1917]'
              }`}
            >
              {isUr ? `${meta.urdu} (${count})` : `${meta.label} (${count})`}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#D8D1C2] rounded-2xl p-10 text-center space-y-2">
          <p className={isUr ? 'font-urdu text-xl text-[#1C1917]' : 'font-display text-xl text-[#1C1917]'}>
            {isUr ? 'کوئی مطابق سپلیمنٹ نہیں ملا' : 'No matching supplements found'}
          </p>
          <p className="text-sm text-[#78716C]">
            {isUr ? 'فلٹرز صاف کریں یا کوئی اور لفظ تلاش کریں۔' : 'Try clearing filters or searching another nutrient.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const cat = SUPPLEMENT_CATEGORY_META[item.category];
            const grade = EVIDENCE_GRADE_META[item.evidenceGrade];
            const isSaved = savedSet.has(item.id);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between bg-white border border-[#D8D1C2] hover:border-[#1B4332] rounded-xl p-5 transition-all shadow-[0_1px_2px_rgba(28,25,23,0.03)] hover:shadow-md"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="font-mono-data px-2 py-0.5 rounded bg-[#F2EFE8] text-[#44403C]">
                        {item.code}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#1B4332]/10 text-[#1B4332] font-medium">
                        {isUr ? cat.urdu : cat.label}
                      </span>
                      {item.safetyAlert && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEE2E2] text-[#991B1B] font-medium">
                          <AlertTriangle className="w-3 h-3" />
                          {isUr ? 'احتیاط' : 'Caution'}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSave(item.id)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Save supplement'}
                      className="p-1.5 rounded-md text-[#78716C] hover:text-[#1B4332] cursor-pointer"
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4 text-[#1B4332]" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>

                  <div>
                    <h2
                      className={
                        isUr
                          ? 'font-urdu text-2xl font-semibold text-[#1B4332] leading-[1.6]'
                          : 'font-display text-xl font-semibold text-[#1C1917] leading-snug'
                      }
                    >
                      {isUr ? item.urduName : item.englishName}
                    </h2>
                    <p className={isUr ? 'font-latin text-xs text-[#78716C] mt-0.5' : 'font-urdu text-lg text-[#1B4332] mt-0.5'}>
                      {isUr ? item.englishName : item.urduName}
                    </p>
                  </div>

                  <p className={`text-xs text-[#57534E] line-clamp-2 ${isUr ? 'leading-[1.9]' : 'leading-relaxed'}`}>
                    {item.summary}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#E5E0D5] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-medium truncate ${grade.className}`}>
                      <ShieldCheck className="w-3 h-3 shrink-0" />
                      <span className="truncate">{isUr ? grade.labelUr : grade.labelEn.split(' ')[0]}</span>
                    </span>
                    {item.ingredients && item.ingredients.length > 0 && (
                      <span className="text-[10px] text-[#78716C] whitespace-nowrap">
                        · {isUr ? `${item.ingredients.length} اجزاء` : `${item.ingredients.length} ingr.`}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg bg-[#1B4332] text-[#FAF8F4] text-xs font-medium hover:bg-[#143326] transition-colors cursor-pointer shrink-0"
                  >
                    <span>{isUr ? 'تفصیل پڑھیں' : 'Open Guide'}</span>
                    <OpenArrow className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
