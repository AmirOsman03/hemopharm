import { BloodTestResult } from '../models/blood-test.model';

export type ResultStatus = 'NORMAL' | 'HIGH' | 'LOW' | 'BORDERLINE' | 'ABNORMAL';
export type Tone = 'normal' | 'borderline' | 'abnormal';

export interface ResultView {
  id: number;
  name: string;
  category: string;
  raw: BloodTestResult;
  displayValue: string;
  unit: string;
  rangeText: string;
  status: ResultStatus;
  tone: Tone;
  /** 0–100 position of the value inside the reference range; null when there is no two-sided range. */
  position: number | null;
  hasRangeBar: boolean;
  explanation: { what: string; context: string };
}

const INFO: Record<string, string> = {
  'глукоза': 'Blood glucose — the sugar circulating in your blood. It shows how well your body regulates insulin and uses sugar for energy.',
  'триглицериди': 'Blood fats that rise with diet, alcohol or metabolic changes. High levels are linked with cardiovascular risk.',
  'вкупен холестерол': 'Total cholesterol in the blood. It is a broad marker of cardiovascular risk, best read together with its fractions.',
  'уреа': 'A waste product from protein breakdown. It reflects how well your kidneys clear waste and how hydrated you are.',
  'креатинин': 'A muscle waste product filtered by the kidneys. It is one of the main markers of kidney function.',
  'alt': 'A liver enzyme. It rises when liver cells are irritated or damaged, including by fatty liver or medication.',
  'ast': 'An enzyme found in liver, heart and muscle. It helps detect injury to those tissues.',
  'серумско железо': 'Iron circulating in the blood. Your body needs it to make haemoglobin and carry oxygen.',
  'специфична тежина': 'Urine concentration. It shows how well your kidneys balance water and dissolved salts.',
  'ph': 'The acidity of your urine. Unusual values can point to metabolic or kidney changes.',
  'леукоцити': 'White blood cells — the cells that fight infection. In urine they can signal inflammation or infection.',
  'еритроцити': 'Red blood cells, which carry oxygen. In urine they can be a sign of bleeding or irritation.',
  'нитрити': 'A by-product of certain bacteria. A positive urine nitrite test can indicate a urinary tract infection.',
  'протеини': 'Protein in the urine. It can appear when the kidney filtering barrier is stressed.',
  'аскорбинска киселина': 'Vitamin C in the urine. High intake can interfere with some of the other urine strip results.',
  'глукоза (урина)': 'Sugar spilled into the urine. It can appear when blood sugar is high or the kidney sugar threshold is low.',
  'кетони': 'By-products of fat breakdown. They can rise with fasting, weight loss or uncontrolled diabetes.',
  'уробилиноген': 'A product of red-cell breakdown. It reflects liver function and bile flow.',
  'билирубин': 'A yellow pigment from breaking down red cells. High levels can indicate liver or bile-duct issues.',
  'седиментација': 'The erythrocyte sedimentation rate (ESR). It is a general marker of inflammation in the body.',
  'wbc': 'White blood cell count. These cells defend the body against infection and inflammation.',
  'lym': 'Lymphocytes — white cells that target viral infections and support immune memory.',
  'mid': 'Mid-sized white cells (monocytes, eosinophils and basophils) involved in immune defence and parasite response.',
  'gran': 'Granulocytes — white cells that are especially active against bacterial infection.',
  'rbc': 'Red blood cell count. It determines how much oxygen your blood can carry.',
  'hgb': 'Haemoglobin, the protein inside red cells that binds and transports oxygen.',
  'hct': 'Haematocrit — the share of your blood volume made up of red cells.',
  'mcv': 'The average size of your red cells. It helps classify different types of anaemia.',
  'mch': 'The average amount of haemoglobin carried by each red cell.',
  'mchc': 'The average concentration of haemoglobin inside your red cells.',
  'rdw-cv': 'How much your red cell sizes vary. Higher variation can occur with nutritional anaemias.',
  'rdw-sd': 'The absolute width of the red cell size distribution — another way to look at size variation.',
  'plt': 'Platelets — small cell fragments that clot blood and stop bleeding.',
  'mpv': 'Mean platelet volume: the average size of your platelets. Larger platelets are usually younger.',
  'pdw': 'Platelet distribution width: how much platelet sizes vary.',
  'pct': 'Plateletcrit: the total volume of blood taken up by platelets.',
  'p-lcc': 'The number of large platelets, which are typically the newest and most active.',
  'p-lcr': 'The share of platelets that are larger than average.',
};

const CATEGORY_INFO: Record<string, string> = {
  'Уринарен статус': 'This marker belongs to the urine status panel. It helps detect infection, inflammation or changes in the way your kidneys filter waste.',
  'Хематолошки статус': 'This marker is part of the complete blood count. It describes your blood cells and helps detect anaemia, infection or clotting problems.',
  'Глуциден статус': 'This marker reflects how your body handles sugar, and is central to detecting and monitoring diabetes.',
  'Липиден статус': 'This marker reflects blood fats, which are an important part of cardiovascular risk assessment.',
};

const SEDIMENT = 'A microscopic urine sediment finding. It helps your clinician detect inflammation, infection or kidney irritation.';
const QUALITATIVE = 'A qualitative urine strip result. It is read as present or absent rather than as a number.';

function infoFor(name: string, category: string): string {
  const key = name.toLowerCase();
  if (INFO[key]) return INFO[key];
  if (name.startsWith('Седимент')) return SEDIMENT;
  if (CATEGORY_INFO[category]) return CATEGORY_INFO[category];
  return QUALITATIVE;
}

function contextFor(status: ResultStatus, rangeText: string, displayValue: string): string {
  switch (status) {
    case 'HIGH':
      return `Your value is above the expected ${rangeText}. Diet, hydration, medication and underlying conditions can all play a part — review it with your clinician.`;
    case 'LOW':
      return `Your value is below the expected ${rangeText}. Causes range from nutrition to organ function, so it is best interpreted by your clinician in context.`;
    case 'BORDERLINE':
      return `Your value sits close to the edge of the expected ${rangeText}. It is still inside the range, but it is worth watching over time.`;
    case 'ABNORMAL':
      return `This result was flagged as abnormal against the expected ${rangeText}. Your clinician can interpret it alongside your symptoms and history.`;
    default:
      return `Your value of ${displayValue} is comfortably within the expected ${rangeText}. No action is usually needed.`;
  }
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));

const SUPERSCRIPTS: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};

export function formatUnit(unit: string): string {
  if (!unit) return '';
  return unit.replace(/10\^(-?\d+)/g, (_, exp: string) => {
    const sup = exp.split('').map((ch) => SUPERSCRIPTS[ch] ?? ch).join('');
    return `×10${sup}`;
  });
}

export function formatRangeText(rangeText: string): string {
  if (!rangeText || rangeText === '—') return rangeText || '—';
  const trimmed = rangeText.trim();
  if (trimmed === '-1 0' || trimmed === '-1-0') return '0';
  const upperOnly = trimmed.match(/^-\s*(\d+(?:[.,]\d+)?)$/);
  if (upperOnly) return `≤ ${upperOnly[1]}`;
  const spacedDash = trimmed.match(/^-\s+(\d+(?:[.,]\d+)?)$/);
  if (spacedDash) return `≤ ${spacedDash[1]}`;
  return rangeText;
}

/** Derives display state from a raw backend row — one place, reused by tables, filters and the drawer. */
export function toResultView(row: BloodTestResult): ResultView {
  const numeric = row.value != null && (row.rawValue == null || /\d/.test(row.rawValue));
  const min = row.referenceRange?.min ?? null;
  const max = row.referenceRange?.max ?? null;
  const value = row.value ?? 0;
  const displayValue = row.rawValue ?? (row.value != null ? String(row.value) : '—');
  const rangeText = formatRangeText(row.referenceRange?.formatted ?? '—');
  const unit = formatUnit(row.unit ?? '');

  let status: ResultStatus;
  if (!numeric) {
    status = row.flag === 'ABNORMAL' ? 'ABNORMAL' : 'NORMAL';
  } else if (max != null && value > max) {
    status = 'HIGH';
  } else if (min != null && value < min) {
    status = 'LOW';
  } else if (min != null && max != null && max > min) {
    const span = max - min;
    status = value <= min + span * 0.1 || value >= max - span * 0.1 ? 'BORDERLINE' : 'NORMAL';
  } else {
    status = 'NORMAL';
  }

  const hasRangeBar = numeric && min != null && max != null && max > min;
  const position = hasRangeBar ? clamp(((value - min!) / (max! - min!)) * 100) : null;
  const tone: Tone = status === 'HIGH' || status === 'LOW' || status === 'ABNORMAL'
    ? 'abnormal'
    : status === 'BORDERLINE' ? 'borderline' : 'normal';
  const name = row.parameterName ?? 'Unknown parameter';
  const category = row.category ?? 'Other';

  return {
    id: row.id,
    name,
    category,
    raw: row,
    displayValue,
    unit,
    rangeText,
    status,
    tone,
    position,
    hasRangeBar,
    explanation: { what: infoFor(name, category), context: contextFor(status, rangeText, displayValue) },
  };
}

export function isAbnormalStatus(status: ResultStatus): boolean {
  return status === 'HIGH' || status === 'LOW' || status === 'ABNORMAL' || status === 'BORDERLINE';
}

export function isOutOfRangeStatus(status: ResultStatus): boolean {
  return status === 'HIGH' || status === 'LOW' || status === 'ABNORMAL';
}
