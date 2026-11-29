import quotesRaw from "../data/quotes.json";

/* --------------------------- quotes ------------------------------- */
/* Iconic quotes (v10). Every quote was verified on the fighter's    */
/* Wikiquote page before admission: the words are his own as the     */
/* source gives them, with the occasion or the quoting publication   */
/* carried in the context field and the source page linked from the  */
/* profile. Quote aggregator sites were never used as a source, and  */
/* lines the sources themselves flag as misattributed stay out.      */
/* Fighters with no verified quotes simply have no quotes section.   */
/*                                                                   */
/* This lives in its own module (v13) so the quotes data loads only  */
/* with the fighter profile chunk, not with the home view.           */

export interface Quote {
  text: string;
  context: string;
  source: string;
}

export const QUOTES = quotesRaw as Record<string, Quote[]>;

export const quotesFor = (name: string): Quote[] | undefined => QUOTES[name];
