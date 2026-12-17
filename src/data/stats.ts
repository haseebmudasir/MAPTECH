/**
 * Company figures for the stats band.
 *
 * DEMO VALUES: the numbers below are placeholders for previewing the design.
 * They are NOT MAPTECH's real figures. Replace each `value` with the real,
 * checkable number and then set `statsAreDemo` to false, which also removes
 * the "Demo figures" label shown on the site.
 *
 * To hide a figure you don't have yet, set its value to null: the site then
 * shows a dash and "Figure to be added".
 */

export type Stat = {
  label: string;
  value: number | null;
  /** Shown after the number, e.g. "+" or "%". */
  suffix?: string;
  /** Optional one-line context under the label. */
  note?: string;
};

/** Keep true until every value below is a real figure. */
export const statsAreDemo = true;

export const stats: Stat[] = [
  { label: "Projects completed", value: 480, suffix: "+", note: "Homes, offices and commercial sites" },
  { label: "Clients served", value: 350, suffix: "+", note: "Homeowners, builders and architects" },
  { label: "Windows and doors installed", value: 6200, suffix: "+", note: "Aluminium and uPVC" },
  { label: "Years in business", value: 12, note: "Designing, fabricating and installing" },
];
