import type { NpcExpression, NpcId } from '../domain/dialogue';

function renderFaceExpression(expression: NpcExpression, accent: string, isAi = false): string {
  const eyeColor = isAi ? '#62f2ff' : '#1b1d1b';
  const browColor = isAi ? '#7bd7e8' : '#262018';
  switch (expression) {
    case 'serious':
      return `
        <path d="M112 126 L132 132" stroke="${browColor}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M168 126 L148 132" stroke="${browColor}" stroke-width="3.2" stroke-linecap="round"/>
        <ellipse cx="122" cy="138" rx="6" ry="3.6" fill="${eyeColor}"/>
        <ellipse cx="158" cy="138" rx="6" ry="3.6" fill="${eyeColor}"/>
        <circle cx="123" cy="138" r="1.4" fill="#fff" opacity="${isAi ? 0.9 : 0.45}"/>
        <circle cx="159" cy="138" r="1.4" fill="#fff" opacity="${isAi ? 0.9 : 0.45}"/>
        <path d="M128 172 L152 170" stroke="${isAi ? accent : '#4a3228'}" stroke-width="2.8" stroke-linecap="round"/>
      `;
    case 'smile':
      return `
        <path d="M112 125 Q122 120 132 126" fill="none" stroke="${browColor}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M148 126 Q158 120 168 125" fill="none" stroke="${browColor}" stroke-width="2.8" stroke-linecap="round"/>
        <ellipse cx="122" cy="138" rx="5.8" ry="4" fill="${eyeColor}"/>
        <ellipse cx="158" cy="138" rx="5.8" ry="4" fill="${eyeColor}"/>
        <circle cx="124" cy="137" r="1.6" fill="#fff" opacity="${isAi ? 0.95 : 0.55}"/>
        <circle cx="160" cy="137" r="1.6" fill="#fff" opacity="${isAi ? 0.95 : 0.55}"/>
        <path d="M128 169 Q140 178 153 168" fill="none" stroke="${isAi ? accent : '#5a3a2f'}" stroke-width="2.8" stroke-linecap="round"/>
      `;
    case 'alert':
      return `
        <path d="M111 122 L131 129" stroke="${browColor}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M169 122 L149 129" stroke="${browColor}" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="122" cy="138" r="5.2" fill="${eyeColor}"/>
        <circle cx="158" cy="138" r="5.2" fill="${eyeColor}"/>
        <circle cx="122" cy="138" r="2.2" fill="${isAi ? '#ff5f52' : '#fff'}" opacity="${isAi ? 0.95 : 0.5}"/>
        <circle cx="158" cy="138" r="2.2" fill="${isAi ? '#ff5f52' : '#fff'}" opacity="${isAi ? 0.95 : 0.5}"/>
        <path d="M130 174 Q140 168 150 174" fill="none" stroke="${isAi ? '#ff7d70' : '#4b2a22'}" stroke-width="3" stroke-linecap="round"/>
      `;
    default:
      return `
        <path d="M112 126 L132 127" stroke="${browColor}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M148 127 L168 126" stroke="${browColor}" stroke-width="2.8" stroke-linecap="round"/>
        <ellipse cx="122" cy="138" rx="5.5" ry="4" fill="${eyeColor}"/>
        <ellipse cx="158" cy="138" rx="5.5" ry="4" fill="${eyeColor}"/>
        <circle cx="123.5" cy="137" r="1.4" fill="#fff" opacity="${isAi ? 0.9 : 0.45}"/>
        <circle cx="159.5" cy="137" r="1.4" fill="#fff" opacity="${isAi ? 0.9 : 0.45}"/>
        <path d="M130 171 L150 171" stroke="${isAi ? accent : '#4d352a'}" stroke-width="2.6" stroke-linecap="round"/>
      `;
  }
}

export function getNpcPortraitSvg(npcId: NpcId, expression: NpcExpression = 'neutral'): string {
  const uid = `${npcId}-${expression}`;
  if (npcId === 'elena') {
    return `
      <svg class="npc-portrait-svg" viewBox="0 0 280 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="엘레나 로스 대위">
        <defs>
          <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#d9b56c" stop-opacity="0.2"/>
            <stop offset="100%" stop-color="#0d100c" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="coat-${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#3f4a37"/>
            <stop offset="100%" stop-color="#1f261b"/>
          </linearGradient>
        </defs>
        <ellipse cx="140" cy="185" rx="115" ry="150" fill="url(#bg-${uid})"/>
        <!-- Hair back -->
        <path d="M88 122 Q86 72 140 62 Q194 72 192 122 L198 186 Q140 202 82 186 Z" fill="#2c221b"/>
        <!-- Shoulders & Trench Coat -->
        <path d="M36 360 L54 252 Q84 220 140 220 Q196 220 226 252 L244 360 Z" fill="url(#coat-${uid})" stroke="#11150f" stroke-width="2"/>
        <!-- Inner tactical shirt & tie -->
        <path d="M114 222 L140 280 L166 222 Z" fill="#181c16"/>
        <path d="M135 224 L145 224 L148 270 L140 282 L132 270 Z" fill="#2d3428"/>
        <!-- Collar & Lapels -->
        <path d="M96 226 L124 218 L140 286 L86 270 Z" fill="#4a5741"/>
        <path d="M184 226 L156 218 L140 286 L194 270 Z" fill="#3a4533"/>
        <!-- Captain Shoulder Bars -->
        <rect x="64" y="236" width="28" height="10" rx="2" fill="#232a1e" stroke="#d9b56c" stroke-width="1.2" transform="rotate(-14 78 241)"/>
        <rect x="70" y="238" width="4" height="6" fill="#d9b56c" transform="rotate(-14 78 241)"/>
        <rect x="78" y="238" width="4" height="6" fill="#d9b56c" transform="rotate(-14 78 241)"/>
        <rect x="188" y="236" width="28" height="10" rx="2" fill="#232a1e" stroke="#d9b56c" stroke-width="1.2" transform="rotate(14 202 241)"/>
        <rect x="195" y="238" width="4" height="6" fill="#d9b56c" transform="rotate(14 202 241)"/>
        <rect x="203" y="238" width="4" height="6" fill="#d9b56c" transform="rotate(14 202 241)"/>
        <!-- Medal Ribbons -->
        <rect x="166" y="274" width="28" height="7" fill="#a84336"/>
        <rect x="166" y="274" width="9" height="7" fill="#d9b56c"/>
        <rect x="175" y="274" width="9" height="7" fill="#3c5f80"/>
        <!-- Neck -->
        <rect x="123" y="186" width="34" height="44" rx="8" fill="#d9b394"/>
        <path d="M123 190 Q140 206 157 190 L157 204 Q140 216 123 204 Z" fill="#b48d71"/>
        <!-- Head -->
        <path d="M97 120 Q97 78 140 76 Q183 78 183 120 Q183 176 140 196 Q97 176 97 120 Z" fill="#e5c1a3"/>
        <path d="M140 140 L136 157 L143 159" fill="none" stroke="#b68c6e" stroke-width="2" stroke-linecap="round"/>
        ${renderFaceExpression(expression, '#d9b56c')}
        <!-- Comms Headset -->
        <path d="M94 128 L94 152 Q94 166 112 170 L125 171" fill="none" stroke="#1b2019" stroke-width="4" stroke-linecap="round"/>
        <rect x="88" y="128" width="12" height="22" rx="4" fill="#2a3127" stroke="#d9b56c" stroke-width="1"/>
        <!-- Officer Cap & Bangs -->
        <path d="M92 114 Q112 96 140 100 Q168 96 188 114 Q172 90 140 86 Q108 90 92 114 Z" fill="#2b2018"/>
        <path d="M84 98 Q140 54 196 98 L190 108 Q140 88 90 108 Z" fill="#3a4533" stroke="#181e15" stroke-width="2"/>
        <path d="M90 104 Q140 86 190 104 L184 114 Q140 99 96 114 Z" fill="#181d15"/>
        <circle cx="140" cy="84" r="6" fill="#d9b56c" stroke="#1b1f16" stroke-width="1.5"/>
        <!-- Rim Light -->
        <path d="M54 252 Q84 220 120 220" fill="none" stroke="#ffe4a3" stroke-width="2" opacity="0.35"/>
      </svg>
    `;
  }

  if (npcId === 'marco') {
    return `
      <svg class="npc-portrait-svg" viewBox="0 0 280 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="마르코 벨리니 상사">
        <defs>
          <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#c9884e" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#0d100c" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <ellipse cx="140" cy="185" rx="115" ry="150" fill="url(#bg-${uid})"/>
        <!-- Heavy Broad Shoulders & Rig -->
        <path d="M22 360 L44 242 Q84 214 140 214 Q196 214 236 242 L258 360 Z" fill="#3a332a" stroke="#14110d" stroke-width="2"/>
        <!-- Utility Vest & Ammo Pouches -->
        <path d="M74 228 L206 228 L218 360 L62 360 Z" fill="#2c2822"/>
        <rect x="86" y="290" width="24" height="34" rx="3" fill="#4f4434" stroke="#1b1712" stroke-width="1.5"/>
        <rect x="116" y="290" width="24" height="34" rx="3" fill="#4f4434" stroke="#1b1712" stroke-width="1.5"/>
        <rect x="164" y="290" width="28" height="34" rx="3" fill="#4f4434" stroke="#1b1712" stroke-width="1.5"/>
        <!-- Cross Ammo Strap -->
        <path d="M92 222 L192 355" stroke="#5d4630" stroke-width="20"/>
        <rect x="112" y="252" width="12" height="5" fill="#c9884e" transform="rotate(53 118 254)"/>
        <rect x="128" y="274" width="12" height="5" fill="#c9884e" transform="rotate(53 134 276)"/>
        <rect x="144" y="296" width="12" height="5" fill="#c9884e" transform="rotate(53 150 298)"/>
        <!-- Sergeant Chevron Patch -->
        <path d="M52 278 L66 268 L80 278 M52 287 L66 277 L80 287" fill="none" stroke="#c9884e" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Neck & Dogtag -->
        <rect x="120" y="184" width="40" height="48" rx="6" fill="#c49473"/>
        <path d="M126 226 L140 250 L154 226" fill="none" stroke="#9b9ea3" stroke-width="2"/>
        <rect x="135" y="248" width="10" height="14" rx="2" fill="#b4b8bd"/>
        <!-- Broad Jaw Head -->
        <path d="M92 118 Q94 74 140 72 Q186 74 188 118 L184 168 Q172 198 140 202 Q108 198 96 168 Z" fill="#d4a27f"/>
        <!-- Stubble Beard -->
        <path d="M98 158 Q140 198 182 158 L180 172 Q168 198 140 202 Q112 198 100 172 Z" fill="#3a2d24" opacity="0.48"/>
        <path d="M140 136 L133 156 L145 159" fill="none" stroke="#a27252" stroke-width="2.5" stroke-linecap="round"/>
        ${renderFaceExpression(expression, '#c9884e')}
        <!-- Beret & Goggles on Brow -->
        <path d="M84 96 Q116 56 178 66 Q204 72 198 98 L90 104 Z" fill="#4f3524" stroke="#1e130c" stroke-width="2"/>
        <rect x="92" y="92" width="96" height="12" rx="4" fill="#231912"/>
        <rect x="104" y="84" width="32" height="20" rx="6" fill="#1b2428" stroke="#c9884e" stroke-width="2.5"/>
        <rect x="144" y="84" width="32" height="20" rx="6" fill="#1b2428" stroke="#c9884e" stroke-width="2.5"/>
        <path d="M108 90 L122 90" stroke="#7dd0ff" stroke-width="2" opacity="0.55"/>
        <path d="M148 90 L162 90" stroke="#7dd0ff" stroke-width="2" opacity="0.55"/>
      </svg>
    `;
  }

  if (npcId === 'kaito') {
    return `
      <svg class="npc-portrait-svg" viewBox="0 0 280 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="카이토 사토 소위">
        <defs>
          <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#a3b87a" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#0d100c" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <ellipse cx="140" cy="185" rx="115" ry="150" fill="url(#bg-${uid})"/>
        <!-- Scout Coat -->
        <path d="M38 360 L58 248 Q92 220 140 220 Q188 220 222 248 L242 360 Z" fill="#3a422d" stroke="#141810" stroke-width="2"/>
        <!-- Binocular Strap & Field Pack -->
        <path d="M100 226 L124 318 M180 226 L156 318" stroke="#221e17" stroke-width="5"/>
        <rect x="116" y="312" width="48" height="32" rx="6" fill="#232820" stroke="#5c664a" stroke-width="1.5"/>
        <!-- Recon Scarf -->
        <path d="M98 206 Q140 226 182 206 L190 246 Q140 264 90 246 Z" fill="#6d6247" stroke="#2a2519" stroke-width="2"/>
        <path d="M106 234 Q140 248 174 234" fill="none" stroke="#8a7c5d" stroke-width="2.5"/>
        <!-- Neck -->
        <rect x="124" y="182" width="32" height="34" fill="#d9b796"/>
        <!-- Head -->
        <path d="M98 118 Q98 78 140 76 Q182 78 182 118 Q182 174 140 194 Q98 174 98 118 Z" fill="#e6c4a4"/>
        <path d="M140 138 L137 156 L143 158" fill="none" stroke="#b58d6c" stroke-width="2" stroke-linecap="round"/>
        ${renderFaceExpression(expression, '#a3b87a')}
        <!-- Subtle cheek scar -->
        <path d="M154 149 L166 156" stroke="#a66f62" stroke-width="1.6" stroke-linecap="round"/>
        <!-- Short Dark Hair -->
        <path d="M94 114 Q102 82 140 82 Q178 82 186 114 L182 102 Q140 94 98 102 Z" fill="#1b1c1f"/>
        <!-- Field Scout Cap -->
        <path d="M92 94 Q140 58 188 94 L192 102 Q140 86 88 102 Z" fill="#4f593b" stroke="#1e2416" stroke-width="2"/>
        <path d="M96 98 L184 98 L178 112 Q140 100 102 112 Z" fill="#2d3421"/>
        <rect x="135" y="76" width="10" height="10" fill="#d9c37a" transform="rotate(45 140 81)"/>
      </svg>
    `;
  }

  if (npcId === 'vera') {
    return `
      <svg class="npc-portrait-svg" viewBox="0 0 280 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="베라 코발스키 소령">
        <defs>
          <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7eb2c9" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#0d100c" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <ellipse cx="140" cy="185" rx="115" ry="150" fill="url(#bg-${uid})"/>
        <!-- Tactical Jacket & Plate Carrier -->
        <path d="M34 360 L54 246 Q88 218 140 218 Q192 218 226 246 L246 360 Z" fill="#242c34" stroke="#0d1216" stroke-width="2"/>
        <path d="M84 226 L196 226 L208 360 L72 360 Z" fill="#1b2229"/>
        <!-- MOLLE Straps -->
        <rect x="92" y="282" width="96" height="10" rx="2" fill="#2c3742"/>
        <rect x="92" y="302" width="96" height="10" rx="2" fill="#2c3742"/>
        <rect x="92" y="322" width="96" height="10" rx="2" fill="#2c3742"/>
        <!-- Shoulder Radio Antenna -->
        <path d="M84 226 L74 176" stroke="#15191d" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="76" y="232" width="18" height="28" rx="3" fill="#2f3b47" stroke="#7eb2c9" stroke-width="1"/>
        <!-- Turtleneck Collar -->
        <path d="M114 198 L166 198 L170 232 L110 232 Z" fill="#171d24" stroke="#313f4d" stroke-width="1.5"/>
        <!-- Hair back (bob cut) -->
        <path d="M86 122 Q86 68 140 64 Q194 68 194 122 L192 178 Q174 186 140 184 Q106 186 88 178 Z" fill="#2c323b"/>
        <!-- Head -->
        <path d="M98 118 Q98 78 140 76 Q182 78 182 118 Q182 174 140 194 Q98 174 98 118 Z" fill="#e8cbb5"/>
        <path d="M140 138 L137 156 L143 158" fill="none" stroke="#b5947d" stroke-width="2" stroke-linecap="round"/>
        ${renderFaceExpression(expression, '#7eb2c9')}
        <!-- Sharp Hair Bangs -->
        <path d="M92 118 Q106 78 146 76 Q178 78 188 116 L180 100 Q150 96 124 114 Q106 102 92 118 Z" fill="#3a424d"/>
        <!-- Spec-Ops Earpiece -->
        <rect x="178" y="130" width="10" height="18" rx="3" fill="#1d242c" stroke="#7eb2c9" stroke-width="1.2"/>
        <path d="M180 144 Q174 166 154 171" fill="none" stroke="#1d242c" stroke-width="2.6" stroke-linecap="round"/>
        <!-- Major Insignia -->
        <path d="M170 250 L176 244 L182 250 L176 256 Z" fill="#7eb2c9"/>
      </svg>
    `;
  }

  // aria (2089 Tactical AI Operator)
  return `
    <svg class="npc-portrait-svg" viewBox="0 0 280 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="아리아 9 전술 오퍼레이터">
      <defs>
        <linearGradient id="bg-${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#62f2ff" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#08121c" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="suit-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#192c3e"/>
          <stop offset="100%" stop-color="#0c1622"/>
        </linearGradient>
      </defs>
      <ellipse cx="140" cy="185" rx="115" ry="150" fill="url(#bg-${uid})"/>
      <!-- Holographic ring behind head -->
      <circle cx="140" cy="130" r="80" fill="none" stroke="#62f2ff" stroke-width="1" stroke-dasharray="10 8" opacity="0.45"/>
      <!-- Sleek Carbon Suit -->
      <path d="M40 360 L60 248 Q92 220 140 220 Q188 220 220 248 L240 360 Z" fill="url(#suit-${uid})" stroke="#26546e" stroke-width="2"/>
      <!-- Glowing circuit seams -->
      <path d="M140 222 L140 360 M84 246 L116 360 M196 246 L164 360" fill="none" stroke="#62f2ff" stroke-width="1.6" opacity="0.55"/>
      <polygon points="140,264 156,280 140,296 124,280" fill="#0e2233" stroke="#62f2ff" stroke-width="2"/>
      <!-- High Collar -->
      <path d="M108 194 L172 194 L178 232 L102 232 Z" fill="#102130" stroke="#62f2ff" stroke-width="1.4"/>
      <!-- Hair (Silver-cyan) -->
      <path d="M88 126 Q86 68 140 62 Q194 68 192 126 L196 196 Q172 204 140 200 Q108 204 84 196 Z" fill="#b8d0dc"/>
      <!-- Head -->
      <path d="M99 118 Q99 78 140 76 Q181 78 181 118 Q181 174 140 194 Q99 174 99 118 Z" fill="#e6ecf2"/>
      <path d="M140 138 L137 156 L143 158" fill="none" stroke="#b0bec9" stroke-width="2" stroke-linecap="round"/>
      ${renderFaceExpression(expression, '#62f2ff', true)}
      <!-- Hair Bangs -->
      <path d="M94 114 Q112 76 144 76 Q174 78 186 114 Q166 94 140 100 Q114 94 94 114 Z" fill="#d3e6f0"/>
      <!-- Holographic Tactical Visor Band -->
      <rect x="98" y="128" width="84" height="19" rx="4" fill="#62f2ff" fill-opacity="0.14" stroke="#62f2ff" stroke-width="1.4"/>
      <path d="M92 136 L78 130 L78 118" fill="none" stroke="#62f2ff" stroke-width="2"/>
      <path d="M188 136 L202 130 L202 118" fill="none" stroke="#62f2ff" stroke-width="2"/>
      <circle cx="78" cy="116" r="3" fill="#62f2ff"/>
      <circle cx="202" cy="116" r="3" fill="#62f2ff"/>
    </svg>
  `;
}
