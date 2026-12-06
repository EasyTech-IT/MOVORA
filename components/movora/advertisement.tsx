import React from 'react';

export type AdPlacementCode = 
  | 'home_hero_bottom' 
  | 'home_mid_content' 
  | 'search_results_top' 
  | 'company_profile_sidebar' 
  | 'footer_top';

interface AdvertisementProps {
  placement: AdPlacementCode;
  className?: string;
}

/**
 * MOVORA Advertisement Component (Phase 9)
 * 
 * Rules:
 * - Visually fits the dark navy / card theme.
 * - Always marked with "Anzeige" / "Werbung".
 * - Never positioned inside a score display or influencing scoring metrics.
 * - Privacy-friendly: no tracking cookies without consent.
 */
export function Advertisement({ placement, className = '' }: AdvertisementProps) {
  return (
    <aside 
      aria-label="Werbung"
      data-placement={placement}
      className={`w-full max-w-5xl mx-auto my-8 p-4 rounded-xl border border-white/10 bg-[#0a1d3b]/60 backdrop-blur-sm text-center font-sans ${className}`}
    >
      <div className="flex items-center justify-between mb-2 px-2">
        <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
          Anzeige
        </span>
        <span className="text-[10px] text-slate-500">
          MOVORA Partnernetzwerk
        </span>
      </div>

      <div className="py-2 px-4 rounded-lg bg-black/20 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-left">
          <p className="text-sm font-semibold text-slate-200">
            Werben auf Deutschlands führender Mobilitätsplattform
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Erreichen Sie monatlich hunderttausende qualitätsbewusste Fahrgäste, Pendler und Flottenbetreiber.
          </p>
        </div>

        <a 
          href="/teams"
          className="inline-flex items-center px-4 py-2 rounded-lg text-xs font-semibold text-navy-950 bg-[#00d1d2] hover:bg-[#00e5e6] transition-colors whitespace-nowrap shadow-sm"
        >
          Mediadaten & Buchung &rarr;
        </a>
      </div>
    </aside>
  );
}
