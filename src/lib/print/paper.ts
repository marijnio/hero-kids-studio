export type PaperSize = 'a4' | 'letter' | '4x6';

export interface PaperConfig {
  id: PaperSize;
  label: string;
  sublabel: string;
  previewWidthClass: string;
  landscapePreviewWidthClass: string;
  widthMm: number;
  heightMm: number;
  marginMm: number;
  cardsPerPage: number;
  standeesPerPage: number;
  pageCssSize: string;
  pageCssMargin: string;
  landscapePageCssSize: string;
  landscapePageCssMargin: string;
}

export const PAPER_ORDER: PaperSize[] = ['a4', 'letter', '4x6'];

export const PAPER_CONFIGS: Record<PaperSize, PaperConfig> = {
  a4: {
    id: 'a4',
    label: 'A4',
    sublabel: '210 × 297 mm',
    previewWidthClass: 'max-w-[210mm]',
    landscapePreviewWidthClass: 'max-w-[297mm]',
    widthMm: 210,
    heightMm: 297,
    marginMm: 9,
    cardsPerPage: 9,
    standeesPerPage: 4,
    pageCssSize: 'A4 portrait',
    pageCssMargin: '9mm',
    landscapePageCssSize: 'A4 landscape',
    landscapePageCssMargin: '9mm',
  },
  letter: {
    id: 'letter',
    label: 'Letter',
    sublabel: '8.5 × 11 in',
    previewWidthClass: 'max-w-[8.5in]',
    landscapePreviewWidthClass: 'max-w-[11in]',
    widthMm: 215.9,
    heightMm: 279.4,
    marginMm: 9,
    cardsPerPage: 9,
    standeesPerPage: 4,
    pageCssSize: 'letter portrait',
    pageCssMargin: '9mm',
    landscapePageCssSize: 'letter landscape',
    landscapePageCssMargin: '9mm',
  },
  '4x6': {
    id: '4x6',
    label: '4×6"',
    sublabel: 'SELPHY CP1500',
    previewWidthClass: 'max-w-[4in]',
    landscapePreviewWidthClass: 'max-w-[6in]',
    widthMm: 101.6,
    heightMm: 152.4,
    marginMm: 4,
    cardsPerPage: 1,
    standeesPerPage: 2,
    pageCssSize: '4in 6in',
    pageCssMargin: '5mm',
    landscapePageCssSize: '6in 4in',
    landscapePageCssMargin: '4mm',
  },
};

export function getPrintPageRule(paper: PaperSize, landscape: boolean): {
  size: string;
  margin: string;
} {
  const cfg = PAPER_CONFIGS[paper];
  if (landscape) {
    return {
      size: cfg.landscapePageCssSize,
      margin: cfg.landscapePageCssMargin,
    };
  }
  return {
    size: cfg.pageCssSize,
    margin: cfg.pageCssMargin,
  };
}
