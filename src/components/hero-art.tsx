'use client';
import type { SpecialtyId } from '@/lib/specialties';

/**
 * Hand-drawn signature doodle/formula floating on the upper-right of the teacher portrait,
 * styled identically to the original Physics E=mc² SVG.
 */
export function SpecialtyDoodle({
  id,
  className = 'energy-formula',
  style,
}: {
  id: SpecialtyId;
  className?: string;
  style?: React.CSSProperties;
}) {
  const common = {
    className,
    style,
    'aria-hidden': true as const,
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (id) {
    case 'physics':
      return (
        <svg {...common} viewBox="0 0 173 77" strokeWidth="4.8">
          <path d="M37 15Q16 18 10 19L6 57Q15 55 31 54M10 37L28 34M46 32L66 31M45 43L65 42M79 31C77 36 76 49 75 55C83 36 95 19 90 54C100 30 114 16 106 53M135 32C128 22 113 43 118 52C121 57 133 48 135 44" />
          <path d="M142 13C148 3 160 6 155 14L143 28L159 26" strokeWidth="3.6" />
          <path d="M79 66Q110 59 139 62" strokeWidth="3.1" />
        </svg>
      );
    case 'chemistry':
      // Handwritten H₂O + small benzene hexagon
      return (
        <svg {...common} viewBox="0 0 180 82" strokeWidth="4.6">
          <path d="M12 18L10 58M36 16L34 57M11 38L35 36" />
          <path d="M47 47C52 39 62 41 58 49L46 61L61 60" strokeWidth="3.4" />
          <path d="M88 18C72 19 67 36 72 48C78 60 98 58 103 44C108 30 100 17 88 18Z" />
          <polygon points="146,16 166,27 166,50 146,61 126,50 126,27" strokeWidth="3.6" />
          <circle cx="146" cy="38.5" r="10" strokeWidth="2.8" />
          <path d="M18 71Q62 64 102 68" strokeWidth="3" />
        </svg>
      );
    case 'biology':
      // Handwritten DNA + playful mini helix curve
      return (
        <svg {...common} viewBox="0 0 176 80" strokeWidth="4.6">
          <path d="M12 18L11 56C34 56 42 46 41 35C40 24 31 17 12 18Z" />
          <path d="M56 56L58 18L84 55L86 17" />
          <path d="M100 56L115 17L129 56M105 42L124 41" />
          <path d="M144 16C162 24 142 40 160 49C168 53 166 60 158 63" strokeWidth="3.3" />
          <path d="M160 16C142 24 162 40 144 49C136 53 138 60 146 63" strokeWidth="3.3" />
          <path d="M22 68Q68 62 118 66" strokeWidth="3" />
        </svg>
      );
    case 'math':
      // Handwritten ∑ + π + √x
      return (
        <svg {...common} viewBox="0 0 180 80" strokeWidth="4.6">
          <path d="M44 17L12 18L31 38L11 58L45 57" />
          <path d="M62 26Q82 20 104 24M74 24L70 57M92 23C90 38 89 56 98 55" />
          <path d="M118 42L126 57L140 18L169 17" strokeWidth="4" />
          <path d="M146 34L162 52M162 34L146 52" strokeWidth="3.8" />
          <path d="M54 69Q98 63 142 67" strokeWidth="3" />
        </svg>
      );
    case 'geology':
      // Handwritten SiO₂ + tiny mountain peak
      return (
        <svg {...common} viewBox="0 0 180 80" strokeWidth="4.4">
          <path d="M35 20C20 16 12 24 18 32C24 40 38 41 34 52C30 60 14 58 10 53" />
          <path d="M49 32L48 56M49 20L49 22" />
          <path d="M77 19C62 20 58 36 63 48C69 59 88 57 92 43C96 30 89 18 77 19Z" />
          <path d="M102 47C107 39 116 42 112 49L101 60L115 59" strokeWidth="3.3" />
          <path d="M126 55L146 22L157 40L164 31L173 55Z" strokeWidth="3.4" />
          <path d="M18 69Q62 63 106 67" strokeWidth="3" />
        </svg>
      );
    case 'science':
      // Handwritten pH 7 + sparkle
      return (
        <svg {...common} viewBox="0 0 176 80" strokeWidth="4.5">
          <path d="M16 32L14 66M16 36C28 24 42 30 39 43C36 53 23 55 15 48" />
          <path d="M56 17L54 56M80 16L78 55M55 37L79 35" />
          <path d="M98 32L116 31M97 43L115 42" strokeWidth="3.8" />
          <path d="M129 19L158 17L140 57M135 37L153 36" />
          <path d="M48 68Q94 62 142 66" strokeWidth="3" />
        </svg>
      );
    case 'arabic':
      // Stylized calligraphic letter ض (لغة الضاد) with flourish
      return (
        <svg {...common} viewBox="0 0 160 88" strokeWidth="5.2">
          <path d="M138 44C122 20 82 22 76 42C72 55 104 56 138 44Z" />
          <path d="M138 44C108 55 78 56 68 48C64 44 65 37 64 44C62 68 24 72 19 48C17 38 22 29 28 25" />
          <circle cx="106" cy="14" r="3.4" fill="currentColor" stroke="none" />
          <path d="M36 78Q82 70 128 75" strokeWidth="3" />
        </svg>
      );
    case 'english':
      // Handwritten "Hello!"
      return (
        <svg {...common} viewBox="0 0 184 78" strokeWidth="4.5">
          <path d="M12 16L10 56M34 15L32 55M11 36L33 35" />
          <path d="M49 42C62 40 68 33 62 28C54 23 44 34 48 47C51 56 63 56 69 49" />
          <path d="M84 15C82 32 80 48 83 55" />
          <path d="M100 15C98 32 96 48 99 55" />
          <path d="M125 28C113 29 109 42 114 50C120 58 134 55 137 44C140 34 134 27 125 28Z" />
          <path d="M156 16L154 44M153 55L153 56" strokeWidth="5" />
          <path d="M24 68Q84 60 144 66" strokeWidth="3" />
        </svg>
      );
    case 'french':
      // Handwritten "Salut!"
      return (
        <svg {...common} viewBox="0 0 184 78" strokeWidth="4.5">
          <path d="M34 20C20 15 11 23 17 31C23 39 37 40 33 51C29 59 14 57 10 52" />
          <path d="M64 33C55 26 44 36 47 48C50 57 62 54 65 44M65 30L64 55" />
          <path d="M82 15C80 33 78 48 81 55" />
          <path d="M96 31C95 45 96 55 105 54C113 53 116 42 116 30M116 30L115 55" />
          <path d="M135 18L133 50C133 55 138 56 144 53M126 31L145 30" />
          <path d="M162 16L160 44M159 55L159 56" strokeWidth="5" />
          <path d="M26 68Q88 60 148 66" strokeWidth="3" />
        </svg>
      );
    case 'german':
      // Handwritten "Hallo!"
      return (
        <svg {...common} viewBox="0 0 184 78" strokeWidth="4.5">
          <path d="M12 16L10 56M34 15L32 55M11 36L33 35" />
          <path d="M66 33C57 26 46 36 49 48C52 57 64 54 67 44M67 30L66 55" />
          <path d="M84 15C82 33 80 48 83 55" />
          <path d="M100 15C98 33 96 48 99 55" />
          <path d="M125 28C113 29 109 42 114 50C120 58 134 55 137 44C140 34 134 27 125 28Z" />
          <path d="M156 16L154 44M153 55L153 56" strokeWidth="5" />
          <path d="M24 68Q86 60 146 66" strokeWidth="3" />
        </svg>
      );
    case 'history':
      // Minimal hand-drawn pyramids + rising sun + timeline arc
      return (
        <svg {...common} viewBox="0 0 176 82" strokeWidth="4.2">
          <path d="M14 60L54 18L94 60Z" />
          <path d="M54 18L68 60" strokeWidth="2.8" />
          <path d="M84 60L116 28L148 60Z" />
          <circle cx="144" cy="19" r="9" strokeWidth="3.2" />
          <path d="M12 69Q82 64 158 69" strokeWidth="3" />
        </svg>
      );
    case 'geography':
      // Hand-drawn compass rose with N + latitude curve
      return (
        <svg {...common} viewBox="0 0 170 86" strokeWidth="4">
          <circle cx="62" cy="48" r="24" strokeWidth="3.4" />
          <path d="M62 18L68 42L92 48L68 54L62 78L56 54L32 48L56 42Z" />
          <path d="M108 56L110 22L134 55L136 21" strokeWidth="4.5" />
          <path d="M104 68Q126 63 148 67" strokeWidth="3" />
        </svg>
      );
    case 'philosophy':
      // Logic implication P -> Q + therefore dots
      return (
        <svg {...common} viewBox="0 0 178 80" strokeWidth="4.5">
          <path d="M16 56L18 18C38 16 44 26 40 35C36 42 25 42 17 40" />
          <path d="M58 37L98 36M86 25L99 36L85 48" strokeWidth="4" />
          <path d="M132 19C116 20 111 36 116 48C122 59 142 57 146 43C150 30 144 18 132 19Z" />
          <path d="M136 46L152 60" />
          <circle cx="164" cy="24" r="2.6" fill="currentColor" stroke="none" />
          <circle cx="158" cy="36" r="2.6" fill="currentColor" stroke="none" />
          <circle cx="170" cy="36" r="2.6" fill="currentColor" stroke="none" />
          <path d="M26 69Q82 62 136 67" strokeWidth="3" />
        </svg>
      );
    case 'psychology':
      // Iconic Greek Psi (Ψ) with hand-drawn flourish
      return (
        <svg {...common} viewBox="0 0 140 88" strokeWidth="5">
          <path d="M70 14L70 68M56 68L84 68" />
          <path d="M32 22C32 48 48 54 70 54C92 54 108 48 108 22" />
          <path d="M24 22L38 22M102 22L116 22" strokeWidth="4" />
          <path d="M36 79Q70 72 104 78" strokeWidth="3" />
        </svg>
      );
    case 'economics':
      // Handwritten S = D + rising arrow %
      return (
        <svg {...common} viewBox="0 0 180 80" strokeWidth="4.4">
          <path d="M36 20C21 15 13 23 19 31C25 39 39 40 35 51C31 59 15 57 11 52" />
          <path d="M54 32L76 31M53 43L75 42" />
          <path d="M92 18L91 56C114 56 122 46 121 35C120 24 111 17 92 18Z" />
          <path d="M136 52L152 34L160 41L172 22M160 22L172 22L172 34" strokeWidth="3.6" />
          <path d="M24 68Q78 62 132 66" strokeWidth="3" />
        </svg>
      );
    case 'programming':
      // Handwritten </> code brackets
      return (
        <svg {...common} viewBox="0 0 176 80" strokeWidth="5">
          <path d="M46 20L14 39L46 58" />
          <path d="M100 14L74 63" />
          <path d="M128 20L160 39L128 58" />
          <path d="M40 72Q88 65 136 71" strokeWidth="3" />
        </svg>
      );
    case 'islamic':
      // Delicate geometric 8-pointed Rub el Hizb star + crescent flourish
      return (
        <svg {...common} viewBox="0 0 140 88" strokeWidth="3.8">
          <rect x="44" y="16" width="52" height="52" rx="4" />
          <rect x="44" y="16" width="52" height="52" rx="4" transform="rotate(45 70 42)" />
          <circle cx="70" cy="42" r="9" strokeWidth="3.2" />
          <path d="M34 80Q70 73 106 79" strokeWidth="2.8" />
        </svg>
      );
    case 'custom':
    default:
      // Handwritten A+ with sparkle
      return (
        <svg {...common} viewBox="0 0 160 80" strokeWidth="4.8">
          <path d="M22 58L44 16L66 58M30 43L58 42" />
          <path d="M84 36L114 36M99 21L99 51" strokeWidth="4.4" />
          <path d="M134 14v14M127 21h14" strokeWidth="3.2" />
          <path d="M26 69Q74 62 118 67" strokeWidth="3" />
        </svg>
      );
  }
}

/**
 * Background orbital ring & sparkle motif behind the teacher portrait.
 * Preserves the signature Physics dashed-circle + tilted white ellipse + floating dots + sparkles,
 * while adding a subtle tasteful accent unique to each specialty family.
 */
export function SpecialtyOrbit({ id }: { id: SpecialtyId }) {
  return (
    <svg className="orbit-drawing" viewBox="0 0 640 600" fill="none" aria-hidden="true">
      <circle
        cx="321"
        cy="360"
        r="270"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="6 9"
        opacity=".48"
      />
      <ellipse
        cx="319"
        cy="354"
        rx="327"
        ry="118"
        transform="rotate(-31 319 354)"
        stroke="white"
        opacity=".9"
        strokeWidth="2"
      />
      <ellipse
        cx="319"
        cy="354"
        rx="322"
        ry="126"
        transform="rotate(-31 319 354)"
        stroke="currentColor"
        opacity=".2"
        strokeWidth="1"
      />

      {/* Subtle specialty-specific geometric accent */}
      {id === 'chemistry' && (
        <g stroke="currentColor" strokeWidth="1.6" opacity=".32">
          <polygon points="540,460 562,473 562,499 540,512 518,499 518,473" />
          <polygon points="96,410 112,419 112,437 96,446 80,437 80,419" />
        </g>
      )}
      {id === 'math' && (
        <g stroke="currentColor" strokeWidth="1.6" opacity=".32">
          <polygon points="535,455 568,510 502,510" />
          <rect x="78" y="405" width="32" height="32" transform="rotate(22 94 421)" />
        </g>
      )}
      {(id === 'geography' || id === 'science') && (
        <ellipse
          cx="321"
          cy="360"
          rx="270"
          ry="92"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 10"
          opacity=".25"
        />
      )}
      {(id === 'islamic' || id === 'arabic') && (
        <g stroke="currentColor" strokeWidth="1.5" opacity=".3">
          <rect x="524" y="464" width="30" height="30" />
          <rect x="524" y="464" width="30" height="30" transform="rotate(45 539 479)" />
        </g>
      )}
      {id === 'programming' && (
        <g stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" opacity=".35">
          <path d="M524 468L510 482L524 496M552 468L566 482L552 496" />
        </g>
      )}
      {id === 'biology' && (
        <g stroke="currentColor" strokeWidth="1.5" opacity=".32">
          <circle cx="542" cy="482" r="20" strokeDasharray="3 5" />
          <circle cx="542" cy="482" r="7" />
        </g>
      )}

      {/* Signature floating dots, plus signs, and white 4-point sparkle */}
      <circle cx="571" cy="149" r="7" fill="var(--hero-accent, #ffb223)" />
      <circle cx="58" cy="353" r="5" fill="currentColor" />
      <circle cx="132" cy="554" r="6" fill="var(--hero-accent, #ffa726)" />
      <circle cx="465" cy="94" r="4" fill="currentColor" opacity=".6" />
      <path
        d="M126 52v20M116 62h20M587 331v22M576 342h22M56 487v16M48 495h16"
        stroke="currentColor"
        strokeWidth="4.4"
        strokeLinecap="round"
        opacity=".72"
      />
      <path
        d="M201 114v14m-7-7h14M479 555v22m-11-11h22M73 265v18m-9-9h18"
        stroke="var(--hero-accent, #ffab14)"
        strokeWidth="4"
        strokeLinecap="round"
        transform="rotate(16 256 321)"
      />
      <path d="M494 277c11-1 13-5 14-14 2 9 5 12 14 14-9 2-12 5-14 14-1-9-3-12-14-14Z" fill="white" />
    </svg>
  );
}
