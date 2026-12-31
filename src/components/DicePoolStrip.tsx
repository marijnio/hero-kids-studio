'use client';

import React from 'react';
import { Crosshair, Heart, Shield, Sparkles, Sword } from 'lucide-react';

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
    { key: 'melee', label: 'Melee', value: Number(melee) || 0, Icon: Sword, cls: 'bg-[#f8eadc] text-[#8c4f13] border-[#e2c6a5]' },
    { key: 'ranged', label: 'Ranged', value: Number(ranged) || 0, Icon: Crosshair, cls: 'bg-[#e3efe8] text-[#1f6246] border-[#bdd9cb]' },
    { key: 'magic', label: 'Magic', value: Number(magic) || 0, Icon: Sparkles, cls: 'bg-[#e3ebf5] text-[#2e4b70] border-[#c2d2e6]' },
    { key: 'armor', label: 'Armor', value: Number(armor) || 0, Icon: Shield, cls: 'bg-[#ece7dd] text-[#3d444d] border-[#cfc5b2]' },
  ];

  return (
    <div className={`flex flex-col ${compact ? 'gap-1.5' : 'gap-2'}`}>
      <div className={`flex flex-wrap items-center ${compact ? 'gap-1' : 'gap-1.5'}`}>
        {stats.map(({ key, label, value, Icon, cls }) => (
          <div
            key={key}
            title={`${label}: ${value}d6`}
            className={`inline-flex items-center gap-1 rounded-md border font-semibold ${cls} ${
              compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-xs'
            }`}
          >
            <Icon className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
            <span>{value}</span>
            {!compact && <span className="opacity-70 font-normal">d6</span>}
          </div>
        ))}
      </div>

      {printableHealthBoxes ? (
        <div className="flex items-center gap-1 flex-wrap">
          <span className="text-[9px] uppercase tracking-wider font-bold text-crimson-brand mr-0.5">
            HP
          </span>
          {Array.from({ length: Math.min(Math.max(Number(health) || 1, 1), 10) }).map((_, i) => (
            <span
              key={i}
              className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] border-[1.5px] border-crimson-brand/80 bg-white"
              aria-label="Health box"
            />
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-1" title={`Health: ${health}`}>
          <Heart className={compact ? 'w-3 h-3 text-crimson-brand fill-crimson-brand/20' : 'w-3.5 h-3.5 text-crimson-brand fill-crimson-brand/20'} />
          <div className="flex items-center gap-0.5">
            {Array.from({ length: Math.min(Math.max(Number(health) || 0, 0), 10) }).map((_, i) => (
              <span
                key={i}
                className={`inline-block rounded-xs border border-crimson-brand/60 bg-crimson-soft ${
                  compact ? 'h-2.5 w-2.5' : 'h-3 w-3'
                }`}
              />
            ))}
            <span className={`ml-1 font-semibold text-crimson-brand ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {health} HP
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
