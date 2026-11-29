import React from 'react';
import type { GraphicStyle, SilhouetteType } from '../types.ts';

interface StudioGarmentVisualProps {
  silhouette: SilhouetteType;
  colorHex: string;
  graphicStyle?: GraphicStyle;
  productSlug?: string;
  view?: 'front' | 'back';
  customText?: string;
  customMethod?: 'Print' | 'Embroidery';
  customArtworkUrl?: string;
  studioImage?: string | null;
  className?: string;
}

function isLightColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62;
}

function shiftHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp(((num >> 16) & 0xff) + amount);
  const g = clamp(((num >> 8) & 0xff) + amount);
  const b = clamp((num & 0xff) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

const BrandLogoPrint: React.FC<{
  graphicStyle: GraphicStyle;
  inkColor: string;
  x: number;
  y: number;
  scale?: number;
}> = ({ graphicStyle, inkColor, x, y, scale = 1 }) => {
  if (graphicStyle === 'monogram') {
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`} fill="none" stroke={inkColor}>
        <path
          d="M-16 -7 L-18 3 C-19 7 -15 9 -11 9 C-7 9 -5 7 -3.5 3 L-1.5 -7 M-3.5 3 L-5 8.5 L3 -6.5 L4.5 8.5 L12.5 -6.5 L14 8.5 L20 -7"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    );
  }

  if (graphicStyle === 'campus') {
    return (
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        <text
          x="0"
          y="3"
          textAnchor="middle"
          fill={inkColor}
          fontSize="16"
          fontWeight="800"
          letterSpacing="1.8"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          URBAN WUAZE
        </text>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <text
        x="0"
        y="4"
        textAnchor="middle"
        fill={inkColor}
        fontSize="24"
        fontWeight="700"
        fontFamily="Caveat, cursive"
      >
        Urban Wuaze
      </text>
    </g>
  );
};

const ArchitecturalStudioGarment: React.FC<{
  silhouette: SilhouetteType;
  colorHex: string;
  graphicStyle: GraphicStyle;
  hideBrandMark?: boolean;
}> = ({ silhouette, colorHex, graphicStyle, hideBrandMark }) => {
  const light = isLightColor(colorHex);
  const base = colorHex;
  const shade = shiftHex(colorHex, light ? -18 : -10);
  const rib = shiftHex(colorHex, light ? -26 : 10);
  const stitch = light ? 'rgba(24,24,27,0.16)' : 'rgba(255,255,255,0.14)';
  const ink = light ? '#18181B' : '#F8FAFC';

  return (
    <svg
      viewBox="0 0 320 320"
      className="w-full h-full select-none"
      role="img"
      aria-label={`Urban Wuaze ${silhouette} studio garment`}
    >
      <defs>
        <linearGradient id={`grad-${silhouette}-${base.replace('#', '')}`} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={shiftHex(base, 8)} />
          <stop offset="55%" stopColor={base} />
          <stop offset="100%" stopColor={shade} />
        </linearGradient>
        <filter id="studio-drop" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#09090B" floodOpacity="0.14" />
        </filter>
      </defs>

      <rect width="320" height="320" fill="#F2F2F5" />

      {silhouette === 'hoodie' && (
        <g filter="url(#studio-drop)">
          <ellipse cx="160" cy="276" rx="80" ry="10" fill="#000000" opacity="0.10" />
          {/* Hood */}
          <path
            d="M116 44 C116 18 204 18 204 44 L208 78 C192 90 128 90 112 78 Z"
            fill={shade}
            stroke={stitch}
            strokeWidth="1.2"
          />
          <path
            d="M128 46 C136 32 184 32 192 46 C192 66 178 76 160 76 C142 76 128 66 128 46 Z"
            fill={shiftHex(base, -24)}
          />
          {/* Sleeves & Body */}
          <path
            d="M114 74 L60 98 L36 194 L66 204 L88 134 L88 262 L232 262 L232 134 L254 204 L284 194 L260 98 L206 74 C190 88 130 88 114 74 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Rib cuffs & hem */}
          <rect x="88" y="248" width="144" height="15" rx="2" fill={rib} stroke={stitch} strokeWidth="0.9" />
          <path d="M36 187 L66 197 L64 205 L34 195 Z" fill={rib} />
          <path d="M284 187 L254 197 L256 205 L286 195 Z" fill={rib} />
          {/* Kangaroo Pocket */}
          <path
            d="M106 192 L214 192 L224 248 L96 248 Z"
            fill={shade}
            stroke={stitch}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Drawstrings with knotted tips */}
          <path d="M148 78 Q146 110 144 132" fill="none" stroke={light ? '#18181B' : '#FFFFFF'} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="144" cy="134" r="2.2" fill={light ? '#18181B' : '#FFFFFF'} />
          <path d="M172 78 Q174 110 176 132" fill="none" stroke={light ? '#18181B' : '#FFFFFF'} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="176" cy="134" r="2.2" fill={light ? '#18181B' : '#FFFFFF'} />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={160} y={138} scale={1.08} />}
        </g>
      )}

      {silhouette === 'zip-hoodie' && (
        <g filter="url(#studio-drop)">
          {/* Hood */}
          <path
            d="M118 42 C118 22 202 22 202 42 L208 76 C192 88 128 88 112 76 Z"
            fill={shade}
            stroke={stitch}
            strokeWidth="1.2"
          />
          <path
            d="M126 44 C132 30 188 30 194 44 C194 64 180 74 160 74 C140 74 126 64 126 44 Z"
            fill={shiftHex(base, -22)}
          />
          {/* Sleeves & Body */}
          <path
            d="M114 74 L60 98 L34 196 L64 206 L88 134 L88 264 L232 264 L232 134 L256 206 L286 196 L260 98 L206 74 C190 88 130 88 114 74 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Rib cuffs & hem */}
          <rect x="88" y="250" width="144" height="15" rx="2" fill={rib} stroke={stitch} strokeWidth="0.9" />
          <path d="M36 189 L66 199 L64 207 L34 197 Z" fill={rib} />
          <path d="M284 189 L254 199 L256 207 L286 197 Z" fill={rib} />
          {/* Metal center zipper */}
          <line x1="160" y1="84" x2="160" y2="264" stroke="#CBD5E1" strokeWidth="3.2" />
          <line x1="160" y1="84" x2="160" y2="264" stroke="#64748B" strokeWidth="1" strokeDasharray="2 2" />
          <rect x="156" y="86" width="8" height="12" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="0.8" />
          {/* Split kangaroo pockets */}
          <path d="M104 202 L152 202 L152 246 L94 246 L94 220 Z" fill={shade} stroke={stitch} strokeWidth="1" />
          <path d="M216 202 L168 202 L168 246 L226 246 L226 220 Z" fill={shade} stroke={stitch} strokeWidth="1" />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={193} y={128} scale={0.74} />}
        </g>
      )}

      {silhouette === 'sweatshirt' && (
        <g filter="url(#studio-drop)">
          <path
            d="M118 58 L62 84 L34 192 L64 202 L90 124 L90 258 L230 258 L230 124 L256 202 L286 192 L258 84 L202 58 C188 76 132 76 118 58 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Crewneck ribbed collar */}
          <path
            d="M118 58 C132 82 188 82 202 58 C194 48 126 48 118 58 Z"
            fill={rib}
            stroke={stitch}
            strokeWidth="1.2"
          />
          <path d="M126 57 C138 72 182 72 194 57" fill="none" stroke={stitch} strokeWidth="1" />
          {/* Raglan drop seams & rib trim */}
          <path d="M90 124 Q102 100 118 68" fill="none" stroke={stitch} strokeWidth="1" />
          <path d="M230 124 Q218 100 202 68" fill="none" stroke={stitch} strokeWidth="1" />
          <rect x="90" y="242" width="140" height="16" rx="2" fill={rib} stroke={stitch} strokeWidth="0.9" />
          <path d="M36 185 L66 195 L64 203 L34 193 Z" fill={rib} />
          <path d="M284 185 L254 195 L256 203 L286 193 Z" fill={rib} />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={160} y={132} scale={1.04} />}
        </g>
      )}

      {silhouette === 'tshirt' && (
        <g filter="url(#studio-drop)">
          <path
            d="M122 56 L68 78 L46 138 L86 150 L94 118 L94 262 L226 262 L226 118 L234 150 L274 138 L252 78 L198 56 C186 74 134 74 122 56 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M122 56 C134 78 186 78 198 56 C190 48 130 48 122 56 Z" fill={rib} stroke={stitch} strokeWidth="1.1" />
          <line x1="94" y1="252" x2="226" y2="252" stroke={stitch} strokeWidth="1" strokeDasharray="3 2" />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={160} y={134} scale={0.96} />}
        </g>
      )}

      {silhouette === 'oversized-tshirt' && (
        <g filter="url(#studio-drop)">
          <path
            d="M118 52 L50 76 L26 154 L76 168 L84 124 L84 272 L236 272 L236 124 L244 168 L294 154 L270 76 L202 52 C188 70 132 70 118 52 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Thick mock rib collar + dropped shoulder line */}
          <path d="M118 52 C132 76 188 76 202 52 C192 44 128 44 118 52 Z" fill={rib} stroke={stitch} strokeWidth="1.3" />
          <line x1="78" y1="90" x2="84" y2="124" stroke={stitch} strokeWidth="1" />
          <line x1="242" y1="90" x2="236" y2="124" stroke={stitch} strokeWidth="1" />
          <line x1="84" y1="262" x2="236" y2="262" stroke={stitch} strokeWidth="1" strokeDasharray="3 2" />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={160} y={136} scale={1.12} />}
        </g>
      )}

      {silhouette === 'crop-top' && (
        <g filter="url(#studio-drop)">
          <path
            d="M124 68 L72 88 L56 142 L92 152 L98 122 L102 214 C138 220 182 220 218 214 L222 122 L228 152 L264 142 L248 88 L196 68 C184 86 136 86 124 68 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M124 68 C136 90 184 90 196 68 C188 60 132 60 124 68 Z" fill={rib} stroke={stitch} strokeWidth="1.1" />
          {/* Cropped double-needle baby-lock hem */}
          <path d="M102 206 C138 212 182 212 218 206" fill="none" stroke={stitch} strokeWidth="1.3" strokeDasharray="2 2" />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={160} y={136} scale={0.94} />}
        </g>
      )}

      {silhouette === 'matching-set' && (
        <g filter="url(#studio-drop)">
          {/* Left: Top Hoodie / Jacket */}
          <g transform="translate(-44, 10) scale(0.76)">
            <path
              d="M118 46 C118 26 202 26 202 46 L208 78 C192 90 128 90 112 78 Z"
              fill={shade}
              stroke={stitch}
              strokeWidth="1.3"
            />
            <path
              d="M114 76 L62 100 L38 192 L66 202 L88 134 L88 262 L232 262 L232 134 L254 202 L282 192 L258 100 L206 76 C190 90 130 90 114 76 Z"
              fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
              stroke={stitch}
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <rect x="88" y="246" width="144" height="16" rx="2" fill={rib} stroke={stitch} strokeWidth="1" />
            <path d="M108 192 L212 192 L222 246 L98 246 Z" fill={shade} stroke={stitch} strokeWidth="1" />
            {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={160} y={136} scale={1.1} />}
          </g>

          {/* Right: Matching Fleece Sweatpants */}
          <g transform="translate(154, 62) scale(0.84)">
            {/* Elastic waistband & drawcord */}
            <rect x="34" y="18" width="92" height="18" rx="4" fill={rib} stroke={stitch} strokeWidth="1.2" />
            <path d="M74 28 L72 48 M86 28 L88 48" stroke={ink} strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            {/* Pant legs */}
            <path
              d="M34 36 L126 36 L138 232 L106 234 L80 110 L54 234 L22 232 Z"
              fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
              stroke={stitch}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Ankle cuffs & thigh mark */}
            <rect x="22" y="220" width="32" height="14" rx="2" fill={rib} stroke={stitch} strokeWidth="0.9" />
            <rect x="106" y="220" width="32" height="14" rx="2" fill={rib} stroke={stitch} strokeWidth="0.9" />
            {!hideBrandMark && <BrandLogoPrint graphicStyle="monogram" inkColor={ink} x={52} y={84} scale={0.55} />}
          </g>
        </g>
      )}

      {silhouette === 'casual-wear' && (
        <g filter="url(#studio-drop)">
          {/* Tailored Quarter-Zip / Wide-Leg Casual Silhouette */}
          <path
            d="M112 52 L134 40 L186 40 L208 52 L208 82 L112 82 Z"
            fill={rib}
            stroke={stitch}
            strokeWidth="1.2"
          />
          <path
            d="M112 74 L60 96 L34 196 L64 206 L88 134 L88 260 L232 260 L232 134 L256 206 L286 196 L260 96 L208 74 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Quarter-zip placket */}
          <line x1="160" y1="54" x2="160" y2="122" stroke="#CBD5E1" strokeWidth="3" />
          <rect x="156" y="76" width="8" height="10" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="0.8" />
          <rect x="88" y="244" width="144" height="16" rx="2" fill={rib} stroke={stitch} strokeWidth="0.9" />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={196} y={136} scale={0.68} />}
        </g>
      )}

      {silhouette === 'cap' && (
        <g filter="url(#studio-drop)">
          <ellipse cx="160" cy="230" rx="86" ry="10" fill="#000000" opacity="0.12" />
          {/* Curved Visor / Brim */}
          <path
            d="M74 194 C76 172 244 172 246 194 C232 226 88 226 74 194 Z"
            fill={shade}
            stroke={stitch}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M84 192 C116 214 204 214 236 192" fill="none" stroke={stitch} strokeWidth="1.2" />
          {/* 6-Panel Crown */}
          <path
            d="M92 188 C88 98 232 98 228 188 C206 176 114 176 92 188 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.3"
          />
          <path d="M160 106 L160 180" stroke={stitch} strokeWidth="1.1" />
          <path d="M160 106 Q122 128 102 184" fill="none" stroke={stitch} strokeWidth="1" />
          <path d="M160 106 Q198 128 218 184" fill="none" stroke={stitch} strokeWidth="1" />
          {/* Top Button */}
          <circle cx="160" cy="106" r="5" fill={rib} stroke={stitch} strokeWidth="1" />
          {/* Eyelets */}
          <circle cx="132" cy="138" r="2.5" fill="none" stroke={stitch} strokeWidth="1.2" />
          <circle cx="188" cy="138" r="2.5" fill="none" stroke={stitch} strokeWidth="1.2" />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={160} y={150} scale={0.88} />}
        </g>
      )}

      {silhouette === 'tote' && (
        <g filter="url(#studio-drop)">
          <ellipse cx="160" cy="276" rx="80" ry="9" fill="#000000" opacity="0.10" />
          {/* Handles */}
          <path
            d="M124 130 C124 50 150 50 150 130"
            fill="none"
            stroke={rib}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M170 130 C170 50 196 50 196 130"
            fill="none"
            stroke={rib}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M124 130 C124 54 196 54 196 130"
            fill="none"
            stroke={stitch}
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />
          {/* Tote Body */}
          <path
            d="M86 126 L94 264 L226 264 L234 126 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Folded Top Hem Rim */}
          <rect x="84" y="124" width="152" height="18" rx="2" fill={rib} stroke={stitch} strokeWidth="1.1" />
          {/* Webbing Lines Down Body */}
          <line x1="124" y1="142" x2="126" y2="264" stroke={stitch} strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="196" y1="142" x2="194" y2="264" stroke={stitch} strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Handle Reinforcement Box-X Stitches */}
          <rect x="119" y="128" width="10" height="10" fill="none" stroke={stitch} strokeWidth="0.9" />
          <line x1="119" y1="128" x2="129" y2="138" stroke={stitch} strokeWidth="0.9" />
          <line x1="129" y1="128" x2="119" y2="138" stroke={stitch} strokeWidth="0.9" />
          <rect x="191" y="128" width="10" height="10" fill="none" stroke={stitch} strokeWidth="0.9" />
          <line x1="191" y1="128" x2="201" y2="138" stroke={stitch} strokeWidth="0.9" />
          <line x1="201" y1="128" x2="191" y2="138" stroke={stitch} strokeWidth="0.9" />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={160} y={192} scale={1.12} />}
        </g>
      )}

      {silhouette === 'backpack' && (
        <g filter="url(#studio-drop)">
          <ellipse cx="160" cy="276" rx="76" ry="9" fill="#000000" opacity="0.10" />
          {/* Top Grab Handle */}
          <path d="M138 68 C138 48 182 48 182 68" fill="none" stroke={rib} strokeWidth="7" strokeLinecap="round" />
          {/* Main Body */}
          <path
            d="M96 90 C96 66 224 66 224 90 L228 262 L92 262 Z"
            fill={`url(#grad-${silhouette}-${base.replace('#', '')})`}
            stroke={stitch}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Top Roll-Down / Header Flap */}
          <path d="M94 90 C94 82 226 82 226 90 L226 128 L94 128 Z" fill={shade} stroke={stitch} strokeWidth="1.2" />
          {/* Center Webbing & Buckle */}
          <line x1="160" y1="90" x2="160" y2="164" stroke="#18181B" strokeWidth="4" />
          <rect x="152" y="118" width="16" height="14" rx="2" fill="#18181B" stroke="#64748B" strokeWidth="1" />
          {/* Front Utility Pocket */}
          <rect x="110" y="164" width="100" height="84" rx="6" fill={shade} stroke={stitch} strokeWidth="1.2" />
          <line x1="116" y1="178" x2="204" y2="178" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="156" y="174" width="8" height="8" rx="1.5" fill="#E2E8F0" />
          {/* Side Pockets */}
          <path d="M86 190 L96 190 L93 258 L84 254 Z" fill={rib} stroke={stitch} strokeWidth="1" />
          <path d="M224 190 L234 190 L236 254 L227 258 Z" fill={rib} stroke={stitch} strokeWidth="1" />
          {!hideBrandMark && <BrandLogoPrint graphicStyle={graphicStyle} inkColor={ink} x={160} y={214} scale={0.78} />}
        </g>
      )}
    </svg>
  );
};

export const StudioGarmentVisual: React.FC<StudioGarmentVisualProps> = ({
  silhouette,
  colorHex,
  graphicStyle = 'script',
  productSlug,
  customText,
  customMethod,
  customArtworkUrl,
  studioImage,
  className = 'w-full h-full',
}) => {
  const hasCustomOverlay = Boolean(customText?.trim() || customArtworkUrl);
  const lightInkBg = isLightColor(colorHex);

  const placementClass =
    silhouette === 'cap'
      ? 'top-[44%] left-1/2 -translate-x-1/2'
      : silhouette === 'tote'
      ? 'top-[58%] left-1/2 -translate-x-1/2'
      : silhouette === 'backpack'
      ? 'top-[64%] left-1/2 -translate-x-1/2'
      : 'top-[40%] left-1/2 -translate-x-1/2';

  // 1. Direct studio image from product record
  if (studioImage) {
    return (
      <div className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}>
        <img
          src={studioImage}
          alt={`Urban Wuaze ${silhouette}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-all duration-300"
        />

        {/* Stealth Noir Pullover: ensures studio flat-lay carries the identical crisp white Urban Wuaze script as the male model */}
        {productSlug === 'stealth-noir-hoodie' && !hasCustomOverlay && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[35%] left-1/2 -translate-x-1/2 font-script font-bold text-white text-[clamp(18px,3.2cqw,34px)] tracking-tight whitespace-nowrap drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
            style={{ fontSize: 'clamp(16px, 9%, 34px)' }}
          >
            Urban Wuaze
          </span>
        )}

        {hasCustomOverlay && (
          <div
            className={`pointer-events-none absolute ${placementClass} flex flex-col items-center justify-center px-3 py-1.5 rounded-lg backdrop-blur-[2px] ${
              lightInkBg ? 'bg-white/80 text-neutral-950' : 'bg-black/60 text-white'
            } shadow-sm border ${lightInkBg ? 'border-black/10' : 'border-white/15'}`}
          >
            {customArtworkUrl && (
              <img
                src={customArtworkUrl}
                alt="Custom artwork preview"
                className="w-10 h-10 object-contain mb-1 rounded"
              />
            )}
            {customText?.trim() && (
              <span className="font-script text-sm sm:text-base font-bold leading-none whitespace-nowrap">
                {customText.slice(0, 24)}
              </span>
            )}
            {customMethod && (
              <span className="text-[8px] font-semibold uppercase tracking-[0.16em] opacity-75 mt-0.5">
                {customMethod}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // 2. Cartoon-style vector illustration for Create Your Own studio
  return (
    <div className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}>
      <ArchitecturalStudioGarment
        silhouette={silhouette}
        colorHex={colorHex}
        graphicStyle={graphicStyle}
        hideBrandMark={hasCustomOverlay}
      />

      {hasCustomOverlay && (
        <div
          className={`pointer-events-none absolute ${placementClass} flex flex-col items-center justify-center px-3 py-1.5 rounded-lg backdrop-blur-[2px] ${
            lightInkBg ? 'bg-white/80 text-neutral-950' : 'bg-black/60 text-white'
          } shadow-sm border ${lightInkBg ? 'border-black/10' : 'border-white/15'}`}
        >
          {customArtworkUrl && (
            <img
              src={customArtworkUrl}
              alt="Custom artwork preview"
              className="w-10 h-10 object-contain mb-1 rounded"
            />
          )}
          {customText?.trim() && (
            <span className="font-script text-sm sm:text-base font-bold leading-none whitespace-nowrap">
              {customText.slice(0, 24)}
            </span>
          )}
          {customMethod && (
            <span className="text-[8px] font-semibold uppercase tracking-[0.16em] opacity-75 mt-0.5">
              {customMethod}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
