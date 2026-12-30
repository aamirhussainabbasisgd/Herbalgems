export type SupplementCategory =
  | 'vitamins'
  | 'minerals'
  | 'fatty-acids'
  | 'probiotics'
  | 'amino-performance'
  | 'metabolic-cellular'
  | 'joint-sleep-eye'
  | 'functional-foods'
  | 'formulas';

export type EvidenceGrade = 'strong' | 'moderate' | 'targeted';

export interface SupplementIngredient {
  nameUr: string;
  nameEn: string;
  amount: string;
  role?: string;
  linkedMufradId?: string;
}

export interface SupplementEntry {
  id: string;
  code: string;
  urduName: string;
  englishName: string;
  category: SupplementCategory;
  evidenceGrade: EvidenceGrade;
  summary: string;
  primaryUses: string[];
  whoBenefits: string[];
  bestForms: string;
  typicalAdultDose: string;
  upperLimit: string;
  timingWithFood: string;
  foodSources: string[];
  drugInteractions: string[];
  caution: string;
  safetyAlert?: boolean;
  modernNotes: string;
  authoritativeRefs: string[];
  ingredients?: SupplementIngredient[];
  linkedMufradIds?: string[];
}

export interface SupplementCategoryMeta {
  label: string;
  urdu: string;
  descUr: string;
  descEn: string;
}

export const SUPPLEMENT_CATEGORY_META: Record<SupplementCategory, SupplementCategoryMeta> = {
  vitamins: {
    label: 'Vitamins',
    urdu: 'وٹامنز',
    descUr: 'بنیادی حیاتین (وٹامن D3، B12، C، فولیٹ، K2 وغیرہ) مع روزانہ مقدار اور حفاظتی حد',
    descEn: 'Essential water- and fat-soluble vitamins with RDA ranges and upper safety limits',
  },
  minerals: {
    label: 'Minerals & Electrolytes',
    urdu: 'معدنیات و الیکٹرولائٹس',
    descUr: 'میگنیشیم، زنک، آئرن، آئوڈین، سیلینیم اور نمکیات کی قابلِ جذب جدید اقسام',
    descEn: 'Bioavailable essential minerals and electrolytes for nerve, blood, and thyroid support',
  },
  'fatty-acids': {
    label: 'Omega-3 & Fatty Acids',
    urdu: 'اومیگا و فیٹی ایسڈز',
    descUr: 'دل، دماغ اور سوجن کے لیے تحقیقی طور پر ثابت شدہ چکنائی والے تیزاب',
    descEn: 'Evidence-backed omega-3 EPA/DHA, algal, cod liver, and essential lipid supplements',
  },
  probiotics: {
    label: 'Probiotics & Prebiotics',
    urdu: 'پروبائیوٹکس و پری بائیوٹکس',
    descUr: 'معدہ، آنتوں کے جراثیم اور مدافعتی توازن کے لیے ثابت شدہ Strains اور ریشہ',
    descEn: 'Clinically studied probiotic strains and fermentable prebiotic fibers for gut health',
  },
  'amino-performance': {
    label: 'Amino Acids & Strength',
    urdu: 'امینو ایسڈز و توانائی',
    descUr: 'پٹھوں، دماغی یکسوئی اور تھکن کے لیے کریٹین، کولاجن اور امینو ایسڈز',
    descEn: 'Creatine, collagen, L-theanine, taurine, NAC, and well-studied amino acids',
  },
  'metabolic-cellular': {
    label: 'Metabolic & Heart Health',
    urdu: 'میٹابولک و قلبی صحت',
    descUr: 'توانائی، کولیسٹرول اور شوگر کی معاونت کے لیے CoQ10، ALA اور بربیرین وغیرہ',
    descEn: 'CoQ10, alpha-lipoic acid, plant sterols, berberine, and vascular antioxidants',
  },
  'joint-sleep-eye': {
    label: 'Joint, Sleep & Eye',
    urdu: 'جوڑ، نیند اور بصارت',
    descUr: 'بصارت کے لیے AREDS2 اجزاء، نیند کے لیے میلاٹونن اور جوڑوں کے لیے ثابت شدہ غذائی مدد',
    descEn: 'Melatonin, lutein/zeaxanthin, glucosamine, undenatured collagen, and recovery nutrients',
  },
  'functional-foods': {
    label: 'Proven Functional Foods',
    urdu: 'ثابت شدہ غذائی اجزاء',
    descUr: 'السی، چیا، اسپغول، چقندر، اسپرولینا اور قدرتی بیٹا گلوکن جیسے مستند اجزاء',
    descEn: 'Whole-food concentrates backed by clinical nutrition trials for fiber, nitrates, and lipids',
  },
  formulas: {
    label: 'Combination Formulas',
    urdu: 'مرکب سپلیمنٹس (مع اجزاء)',
    descUr: 'ایک سے زیادہ ثابت شدہ اجزاء پر مشتمل مستند فارمولاز — ہر جزء کی مقدار اور کام کی تفصیل کے ساتھ',
    descEn: 'Multi-ingredient evidence-based supplement stacks with full ingredient-by-ingredient amounts and roles',
  },
};

export const SUPPLEMENT_CATEGORY_ORDER: SupplementCategory[] = [
  'formulas',
  'vitamins',
  'minerals',
  'fatty-acids',
  'probiotics',
  'amino-performance',
  'metabolic-cellular',
  'joint-sleep-eye',
  'functional-foods',
];

export const EVIDENCE_GRADE_META: Record<
  EvidenceGrade,
  { labelEn: string; labelUr: string; className: string; descEn: string; descUr: string }
> = {
  strong: {
    labelEn: 'Strong Clinical Evidence',
    labelUr: 'مضبوط کلینیکل شواہد',
    className: 'bg-[#1B4332]/12 text-[#1B4332] border-[#1B4332]/25',
    descEn: 'Backed by consistent human RCTs, meta-analyses, or established clinical guidelines.',
    descUr: 'متعدد انسانی کلینیکل ٹرائلز اور معیاری طبی رہنما اصولوں سے ثابت شدہ۔',
  },
  moderate: {
    labelEn: 'Moderate Evidence',
    labelUr: 'درمیانے کلینیکل شواہد',
    className: 'bg-[#8A5A2B]/12 text-[#784A1E] border-[#8A5A2B]/25',
    descEn: 'Promising human clinical trials with meaningful effect sizes; individual response varies.',
    descUr: 'مستند انسانی مطالعے موجود ہیں؛ تاہم اثر ہر فرد اور صورتِ حال کے مطابق مختلف ہوتا ہے۔',
  },
  targeted: {
    labelEn: 'Targeted / Deficiency Use',
    labelUr: 'مخصوص کمی / حالت کے لیے',
    className: 'bg-[#334155]/10 text-[#334155] border-[#334155]/25',
    descEn: 'Best reserved for lab-confirmed deficiency, specific life stages, or medical guidance.',
    descUr: 'خون کے ٹیسٹ سے ثابت شدہ کمی، حمل یا مخصوص طبی حالت میں معالج کے مشورے سے موزوں۔',
  },
};
