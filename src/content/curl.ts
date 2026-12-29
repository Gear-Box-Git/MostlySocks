/** Lines are typed with plain quotes and printed with proper ones: ‘quoted’, it’s, “said”. */
export const curl = (t: string): string => t
  .replace(/(^|[\s(\[“‘—])'(?=\S)/g, '$1‘').replace(/'/g, '’')
  .replace(/(^|[\s(\[‘—])"(?=\S)/g, '$1“').replace(/"/g, '”');
