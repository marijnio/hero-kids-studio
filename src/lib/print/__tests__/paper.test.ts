import { describe, expect, it } from 'vitest';
import { getPrintPageRule, PAPER_CONFIGS, PAPER_ORDER } from '../paper';

describe('print paper configuration', () => {
  it('includes a4, letter, and 4x6 in order', () => {
    expect(PAPER_ORDER).toEqual(['a4', 'letter', '4x6']);
  });

  it('configures Canon SELPHY CP1500 4x6 portrait defaults', () => {
    const cfg = PAPER_CONFIGS['4x6'];
    expect(cfg.cardsPerPage).toBe(1);
    expect(cfg.standeesPerPage).toBe(2);
    expect(getPrintPageRule('4x6', false)).toEqual({
      size: '4in 6in',
      margin: '5mm',
    });
  });

  it('switches 4x6 maps to landscape 6x4', () => {
    expect(getPrintPageRule('4x6', true)).toEqual({
      size: '6in 4in',
      margin: '4mm',
    });
  });

  it('switches a4 and letter to landscape when requested', () => {
    expect(getPrintPageRule('a4', true)).toEqual({
      size: 'A4 landscape',
      margin: '9mm',
    });
    expect(getPrintPageRule('letter', true)).toEqual({
      size: 'letter landscape',
      margin: '9mm',
    });
    expect(getPrintPageRule('a4', false)).toEqual({
      size: 'A4 portrait',
      margin: '9mm',
    });
    expect(getPrintPageRule('letter', false)).toEqual({
      size: 'letter portrait',
      margin: '9mm',
    });
  });
});
