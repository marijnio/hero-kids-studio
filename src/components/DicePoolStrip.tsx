'use client';

import React from 'react';
import { Crosshair, Heart, Shield, Sparkles, Sword } from 'lucide-react';
import { getHealthBoxLabels } from '@/lib/campaign/types';

interface DicePoolStripProps {
  melee?: number;
  ranged?: number;
  magic?: number;
  armor?: number;
  health?: number;
  compact?: boolean;
  printableHealthBoxes?: boolean;
}

export function DicePoolStrip({
  melee = 0,
  ranged = 0,
  magic = 0,
  armor = 0,
  health = 0,
  compact = false,
  printableHealthBoxes = false,
}: DicePoolStripProps) {
  const stats = [
    { key: 'melee', label: 'Handwapen', short: 'Hand', value: Number(melee) || 0, Icon: Sword, cls: 'bg-[#f8eadc] text-[#8c4f13] border-[#e2c6a5]' },
    { key: 'ranged', label: 'Afstand', short: 'Afst', value: Number(ranged) || 0, Icon: Crosshair, cls: 'bg-[#e3efe8] text-[#1f6246] border-[#bdd9cb]' },
    { key: 'magic', label: 'Magie', short: 'Mag', value: Number(magic) || 0, Icon: Sparkles, cls: 'bg-[#e3ebf5] text-[#2e4b70] border-[#c2d2e6]' },
    { key: 'armor', label: 'Verdediging', short: 'Verd', value: Number(armor) || 0, Icon: Shield, cls: 'bg-[#ece7dd] text-[#3d444d] border-[#cfc5b2]' },
  ];

  const boxLabels = getHealthBoxLabels(health);

  return (
    <div className={`flex flex-col ${compact ? 'gap-1.5' : 'gap-2'}`}>
      <div className={`flex flex-wrap items-center ${compact ? 'gap-1' : 'gap-1.5'}`}>
        {stats.map(({ key, label, short, value, Icon, cls }) => (
          <div
            key={key}
            title={`${label}: ${value} d6`}
            className={`inline-flex items-center gap-1 rounded-md border font-semibold ${cls} ${
              compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'
            }`}
          >
            <Icon className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
            {!compact && <span className="opacity-75 font-medium hidden sm:inline">{short}</span>}
            <span>{value}</span>
            {!compact && <span className="opacity-65 font-normal">d6</span>}
          </div>
        ))}
      </div>

      {printableHealthBoxes ? (
        <div className="flex items-end gap-1 flex-wrap">
          <Heart className="w-3.5 h-3.5 text-crimson-brand fill-crimson-brand/20 mb-0.5 mr-0.5 shrink-0" />
          {boxLabels.map((lbl, i) => (
            <div
              key={i}
              className="inline-flex flex-col items-center justify-end min-w-[30px] h-[22px] px-1 pb-0.5 rounded-[3px] border-[1.4px] border-crimson-brand/80 bg-white"
              aria-label={`Levenskracht vak ${lbl}`}
            >
              <span className="text-[6.5px] font-semibold tracking-tight text-ink-soft leading-none">
                {lbl}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-1 flex-wrap" title={`Levenskracht: ${boxLabels.join(' · ')}`}>
          <Heart className={compact ? 'w-3 h-3 text-crimson-brand fill-crimson-brand/20' : 'w-3.5 h-3.5 text-crimson-brand fill-crimson-brand/20'} />
          <div className="flex items-center gap-0.5">
            {boxLabels.map((lbl, i) => (
              <span
                key={i}
                title={lbl}
                className={`inline-flex items-center justify-center rounded-xs border border-crimson-brand/55 bg-crimson-soft text-[7px] font-bold text-crimson-brand/85 ${
                  compact ? 'h-3.5 px-1' : 'h-4 px-1.5'
                }`}
              >
                {compact ? lbl.slice(0, 2) : lbl}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
