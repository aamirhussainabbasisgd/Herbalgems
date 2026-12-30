import { type SupplementEntry } from '../types/supplement';
import { SUPPLEMENTS_CATALOG_A } from './supplementsCatalogA';
import { SUPPLEMENTS_CATALOG_B } from './supplementsCatalogB';
import { SUPPLEMENTS_CATALOG_FORMULAS } from './supplementsCatalogFormulas';

/**
 * Khazain al-Mukammilat — Volume III of Khazain al-Mufradat
 * Compiled by Hakeem Aamir Hussain Abbasi.
 *
 * Evidence-based modern food supplements, multi-ingredient combination
 * formulas (with ingredient-by-ingredient breakdowns), essential vitamins,
 * bioavailable minerals, probiotics, amino acids, metabolic nutrients, and
 * proven functional foods.
 */
export const SUPPLEMENTS_CATALOG: SupplementEntry[] = [
  ...SUPPLEMENTS_CATALOG_FORMULAS,
  ...SUPPLEMENTS_CATALOG_A,
  ...SUPPLEMENTS_CATALOG_B,
];
