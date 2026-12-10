import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'images', 'parts')
mkdirSync(outDir, { recursive: true })

const W = 800
const H = 800

const frame = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#141416"/>
      <stop offset="0.55" stop-color="#0d0d0f"/>
      <stop offset="1" stop-color="#1a1210"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.16" r="0.75">
      <stop offset="0" stop-color="#e02424" stop-opacity="0.35"/>
      <stop offset="0.55" stop-color="#7a1410" stop-opacity="0.12"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f7e2a6"/>
      <stop offset="0.45" stop-color="#e3b354"/>
      <stop offset="1" stop-color="#a97a22"/>
    </linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="#e8ecf2"/>
      <stop offset="0.5" stop-color="#9aa3ae"/>
      <stop offset="1" stop-color="#5b636d"/>
    </linearGradient>
    <linearGradient id="red" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff5a4a"/>
      <stop offset="1" stop-color="#9d140d"/>
    </linearGradient>
    <linearGradient id="darkmetal" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3a3d43"/>
      <stop offset="1" stop-color="#17181b"/>
    </linearGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#000000" flood-opacity="0.55"/>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g stroke="#ffffff" stroke-opacity="0.04">
    ${Array.from({ length: 15 }, (_, i) => `<line x1="${(i + 1) * 50}" y1="0" x2="${(i + 1) * 50}" y2="${H}"/>`).join('')}
    ${Array.from({ length: 15 }, (_, i) => `<line x1="0" y1="${(i + 1) * 50}" x2="${W}" y2="${(i + 1) * 50}"/>`).join('')}
  </g>
  <rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="28" fill="none" stroke="url(#gold)" stroke-opacity="0.35" stroke-width="2"/>
  <ellipse cx="400" cy="690" rx="230" ry="26" fill="#000000" opacity="0.45"/>
`

const label = (text) =>
  `<text x="400" y="742" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="26" letter-spacing="6" fill="#e3b354" fill-opacity="0.8">${text}</text>`

const art = {
  disc: () => `
    <g filter="url(#shadow)">
      <circle cx="400" cy="400" r="252" fill="url(#steel)"/>
      <circle cx="400" cy="400" r="252" fill="none" stroke="#101012" stroke-width="18"/>
      <circle cx="400" cy="400" r="214" fill="none" stroke="#6c747e" stroke-width="2" stroke-opacity="0.6"/>
      <g fill="#1b1c1f">
        ${Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2
          const x = 400 + Math.cos(a) * 176
          const y = 400 + Math.sin(a) * 176
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13"/>`
        }).join('')}
      </g>
      <g stroke="#4b525b" stroke-width="10" stroke-linecap="round">
        ${Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2
          const x1 = 400 + Math.cos(a) * 100
          const y1 = 400 + Math.sin(a) * 100
          const x2 = 400 + Math.cos(a) * 150
          const y2 = 400 + Math.sin(a) * 150
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`
        }).join('')}
      </g>
      <circle cx="400" cy="400" r="96" fill="url(#darkmetal)" stroke="url(#gold)" stroke-width="7"/>
      <circle cx="400" cy="400" r="34" fill="#0b0b0c" stroke="url(#gold)" stroke-width="4"/>
      <g fill="#0b0b0c" stroke="#5b636d" stroke-width="3">
        ${Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2
          const x = 400 + Math.cos(a) * 62
          const y = 400 + Math.sin(a) * 62
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15"/>`
        }).join('')}
      </g>
      <g transform="rotate(-24 400 400)">
        <rect x="628" y="286" width="112" height="228" rx="30" fill="url(#red)" stroke="#5c0d09" stroke-width="6"/>
        <rect x="650" y="318" width="68" height="164" rx="16" fill="#0f0f11" opacity="0.55"/>
      </g>
    </g>
    ${label('BRAKE DISC')}
  `,
  pads: () => `
    <g filter="url(#shadow)">
      <g transform="translate(140 250) rotate(-8)">
        <rect width="300" height="150" rx="18" fill="url(#steel)" stroke="#4a515a" stroke-width="5"/>
        <rect x="18" y="18" width="264" height="52" rx="10" fill="url(#red)"/>
        <path d="M40 114 h220" stroke="#0d0d0f" stroke-width="6" stroke-dasharray="22 12"/>
      </g>
      <g transform="translate(330 400) rotate(-8)">
        <rect width="300" height="150" rx="18" fill="url(#steel)" stroke="#4a515a" stroke-width="5"/>
        <rect x="18" y="18" width="264" height="52" rx="10" fill="url(#red)"/>
        <path d="M40 114 h220" stroke="#0d0d0f" stroke-width="6" stroke-dasharray="22 12"/>
        <path d="M258 132 q26 34 -6 52" stroke="url(#gold)" stroke-width="6" fill="none"/>
      </g>
    </g>
    ${label('BRAKE PADS')}
  `,
  'oil-filter': () => `
    <g filter="url(#shadow)">
      <rect x="300" y="250" width="200" height="300" rx="34" fill="#1f7a4d" stroke="#0c3f27" stroke-width="6"/>
      <rect x="300" y="250" width="200" height="300" rx="34" fill="url(#steel)" opacity="0.18"/>
      <g stroke="#0c3f27" stroke-width="8">
        ${Array.from({ length: 9 }, (_, i) => `<line x1="${306 + i * 22}" y1="252" x2="${306 + i * 22}" y2="292"/>`).join('')}
      </g>
      <rect x="288" y="238" width="224" height="54" rx="16" fill="url(#steel)" stroke="#4a515a" stroke-width="4"/>
      <rect x="300" y="330" width="200" height="92" fill="url(#gold)"/>
      <text x="400" y="386" text-anchor="middle" font-family="Arial, sans-serif" font-size="40" font-weight="700" fill="#141416">MANN</text>
      <rect x="330" y="548" width="140" height="34" rx="12" fill="url(#steel)"/>
      <g stroke="#2b2f34" stroke-width="5">
        ${Array.from({ length: 5 }, (_, i) => `<line x1="${340 + i * 26}" y1="550" x2="${344 + i * 26}" y2="580"/>`).join('')}
      </g>
    </g>
    ${label('OIL FILTER')}
  `,
  'air-filter': () => `
    <g filter="url(#shadow)">
      <rect x="180" y="270" width="440" height="270" rx="22" fill="url(#darkmetal)" stroke="url(#gold)" stroke-width="6"/>
      <g stroke="#c8ced6" stroke-width="7" stroke-linecap="round" opacity="0.85">
        ${Array.from({ length: 21 }, (_, i) => `<line x1="${200 + i * 20}" y1="292" x2="${200 + i * 20}" y2="518"/>`).join('')}
      </g>
      <rect x="196" y="286" width="408" height="238" rx="12" fill="none" stroke="#0b0b0c" stroke-width="8" opacity="0.5"/>
    </g>
    ${label('AIR FILTER')}
  `,
  'cabin-filter': () => `
    <g filter="url(#shadow)">
      <rect x="214" y="244" width="372" height="312" rx="20" fill="#2f333a" stroke="url(#gold)" stroke-width="6"/>
      <g fill="#111214">
        ${Array.from({ length: 8 }, (_, row) =>
          Array.from({ length: 10 }, (_, col) => {
            const x = 236 + col * 34 + (row % 2) * 17
            const y = 268 + row * 35
            return x < 566 ? `<circle cx="${x}" cy="${y}" r="7"/>` : ''
          }).join(''),
        ).join('')}
      </g>
      <rect x="214" y="244" width="372" height="16" rx="8" fill="url(#gold)"/>
    </g>
    ${label('CABIN FILTER')}
  `,
  'engine-oil': () => `
    <g filter="url(#shadow)">
      <path d="M320 262 q0-44 44-44 h96 q44 0 44 44 v24 h-184z" fill="#26282d" stroke="#0f1012" stroke-width="5"/>
      <rect x="300" y="278" width="200" height="300" rx="26" fill="url(#darkmetal)" stroke="#0f1012" stroke-width="6"/>
      <rect x="300" y="352" width="200" height="130" fill="url(#red)"/>
      <text x="400" y="410" text-anchor="middle" font-family="Arial, sans-serif" font-size="46" font-weight="700" fill="#f7e2a6">5W-30</text>
      <text x="400" y="452" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" letter-spacing="3" fill="#f7e2a6">SYNTHETIC</text>
      <rect x="352" y="214" width="96" height="52" rx="12" fill="url(#gold)"/>
      <path d="M320 556 h160" stroke="#0f1012" stroke-width="6"/>
    </g>
    ${label('ENGINE OIL')}
  `,
  coolant: () => `
    <g filter="url(#shadow)">
      <rect x="316" y="238" width="168" height="60" rx="14" fill="url(#gold)"/>
      <rect x="346" y="286" width="108" height="46" fill="#2c2f35"/>
      <rect x="300" y="320" width="200" height="256" rx="34" fill="#3a1a17" stroke="#120606" stroke-width="6"/>
      <rect x="300" y="396" width="200" height="150" rx="18" fill="url(#red)" opacity="0.9"/>
      <text x="400" y="462" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#ffe9c4">G12++</text>
      <text x="400" y="500" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" letter-spacing="2" fill="#ffe9c4">ANTIFREEZE</text>
    </g>
    ${label('COOLANT')}
  `,
  battery: () => `
    <g filter="url(#shadow)">
      <rect x="212" y="268" width="376" height="284" rx="18" fill="#1c1e22" stroke="#0a0a0c" stroke-width="7"/>
      <rect x="212" y="268" width="376" height="44" rx="16" fill="#2c3037"/>
      <rect x="252" y="238" width="64" height="42" rx="8" fill="url(#red)"/>
      <rect x="486" y="238" width="64" height="42" rx="8" fill="url(#steel)"/>
      <rect x="240" y="340" width="320" height="120" rx="10" fill="url(#gold)" opacity="0.92"/>
      <text x="400" y="392" text-anchor="middle" font-family="Arial, sans-serif" font-size="46" font-weight="700" fill="#151515">60 Ah</text>
      <text x="400" y="436" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" fill="#151515">540 A EN</text>
      <path d="M470 470 l-38 62 h34 l-22 56 64-78 h-36z" fill="#0f1a33" opacity="0.85"/>
    </g>
    ${label('BATTERY')}
  `,
  spark: () => `
    <g filter="url(#shadow)">
      <rect x="374" y="176" width="52" height="60" rx="8" fill="url(#gold)"/>
      <rect x="356" y="236" width="88" height="150" rx="34" fill="#e9e3d6" stroke="#a8a091" stroke-width="5"/>
      <rect x="330" y="386" width="140" height="76" rx="10" fill="url(#steel)" stroke="#565d66" stroke-width="5"/>
      <g stroke="#3a4048" stroke-width="7">
        ${Array.from({ length: 6 }, (_, i) => `<line x1="${336 + i * 22}" y1="392" x2="${336 + i * 22}" y2="456"/>`).join('')}
      </g>
      <rect x="362" y="462" width="76" height="96" rx="8" fill="#8e959e"/>
      <g stroke="#6a727c" stroke-width="6">
        ${Array.from({ length: 5 }, (_, i) => `<line x1="366" y1="${474 + i * 16}" x2="434" y2="${474 + i * 16 - 10}"/>`).join('')}
      </g>
      <path d="M400 558 v46" stroke="url(#gold)" stroke-width="7"/>
      <path d="M382 604 q18 22 36 0" stroke="url(#gold)" stroke-width="7" fill="none"/>
    </g>
    ${label('SPARK PLUG')}
  `,
  headlamp: () => `
    <g filter="url(#shadow)">
      <circle cx="400" cy="352" r="150" fill="url(#gold)" opacity="0.18"/>
      <circle cx="400" cy="352" r="112" fill="#f7ecc9" opacity="0.9"/>
      <circle cx="400" cy="352" r="112" fill="none" stroke="#c9b98d" stroke-width="6"/>
      <rect x="368" y="452" width="64" height="46" fill="url(#steel)"/>
      <rect x="356" y="498" width="88" height="56" rx="8" fill="url(#gold)"/>
      <rect x="336" y="554" width="128" height="34" rx="8" fill="url(#steel)"/>
      <g stroke="#8d939b" stroke-width="5">
        ${Array.from({ length: 4 }, (_, i) => `<line x1="${344 + i * 30}" y1="600" x2="${344 + i * 30}" y2="640"/>`).join('')}
      </g>
      <path d="M254 250 q146-90 292 0" stroke="url(#gold)" stroke-width="5" fill="none" opacity="0.7"/>
    </g>
    ${label('LED H7')}
  `,
  shock: () => `
    <g filter="url(#shadow)">
      <rect x="382" y="196" width="36" height="120" rx="10" fill="url(#steel)"/>
      <rect x="362" y="300" width="76" height="34" rx="10" fill="#22252a"/>
      <g stroke="url(#gold)" stroke-width="12" fill="none" stroke-linecap="round">
        ${Array.from({ length: 7 }, (_, i) => {
          const y = 340 + i * 34
          return `<path d="M342 ${y} q58 26 116 0"/>`
        }).join('')}
      </g>
      <rect x="366" y="330" width="68" height="250" rx="26" fill="url(#darkmetal)"/>
      <rect x="380" y="182" width="40" height="26" rx="8" fill="url(#gold)"/>
      <circle cx="400" cy="600" r="26" fill="#15161a" stroke="#6a727c" stroke-width="5"/>
    </g>
    ${label('SHOCK ABSORBER')}
  `,
  stabilizer: () => `
    <g filter="url(#shadow)">
      <rect x="196" y="384" width="408" height="34" rx="17" fill="url(#steel)"/>
      <circle cx="206" cy="401" r="44" fill="url(#darkmetal)" stroke="url(#gold)" stroke-width="6"/>
      <circle cx="594" cy="401" r="44" fill="url(#darkmetal)" stroke="url(#gold)" stroke-width="6"/>
      <rect x="236" y="370" width="60" height="62" rx="14" fill="#1b1d21"/>
      <rect x="504" y="370" width="60" height="62" rx="14" fill="#1b1d21"/>
      <g stroke="#0b0b0c" stroke-width="5">
        <line x1="262" y1="376" x2="262" y2="426"/>
        <line x1="530" y1="376" x2="530" y2="426"/>
      </g>
    </g>
    ${label('STABILIZER LINK')}
  `,
  'brake-fluid': () => `
    <g filter="url(#shadow)">
      <rect x="356" y="216" width="88" height="46" rx="10" fill="url(#gold)"/>
      <path d="M340 262 h120 l18 60 v186 q0 34-34 34 h-88 q-34 0-34-34 v-186z" fill="#26282d" stroke="#0f1012" stroke-width="6"/>
      <rect x="318" y="356" width="164" height="128" rx="12" fill="url(#red)"/>
      <text x="400" y="410" text-anchor="middle" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#ffe9c4">DOT-4</text>
      <text x="400" y="446" text-anchor="middle" font-family="Arial, sans-serif" font-size="17" letter-spacing="2" fill="#ffe9c4">BRAKE FLUID</text>
    </g>
    ${label('BRAKE FLUID')}
  `,
  'fuel-filter': () => `
    <g filter="url(#shadow)">
      <rect x="300" y="322" width="200" height="156" rx="34" fill="url(#steel)" stroke="#575e67" stroke-width="6"/>
      <rect x="258" y="374" width="46" height="52" rx="10" fill="#2b2f35"/>
      <rect x="496" y="374" width="46" height="52" rx="10" fill="#2b2f35"/>
      <rect x="330" y="322" width="140" height="26" rx="12" fill="url(#gold)"/>
      <rect x="300" y="252" width="200" height="46" rx="10" fill="none" stroke="#6a727c" stroke-width="6"/>
      <path d="M352 298 v22 M448 298 v22" stroke="#6a727c" stroke-width="6"/>
    </g>
    ${label('FUEL FILTER')}
  `,
  wiper: () => `
    <g filter="url(#shadow)">
      <path d="M180 470 q220-150 440 0" stroke="#101114" stroke-width="34" fill="none" stroke-linecap="round"/>
      <path d="M186 462 q214-142 428 0" stroke="#2b2f35" stroke-width="22" fill="none" stroke-linecap="round"/>
      <path d="M400 330 v-96" stroke="url(#steel)" stroke-width="16" stroke-linecap="round"/>
      <path d="M400 234 q-40-6-52 30" stroke="url(#steel)" stroke-width="14" fill="none" stroke-linecap="round"/>
      <rect x="286" y="430" width="228" height="18" rx="9" fill="url(#gold)" opacity="0.85"/>
    </g>
    ${label('WIPER BLADE')}
  `,
  mat: () => `
    <g filter="url(#shadow)">
      <path d="M240 300 l320 0 l40 250 l-400 0 z" fill="#1d1f24" stroke="url(#gold)" stroke-width="6"/>
      <path d="M262 322 l276 0 l30 206 l-336 0 z" fill="#26292f"/>
      <g stroke="#3a3f47" stroke-width="3">
        ${Array.from({ length: 7 }, (_, i) => `<line x1="${276 + i * 40}" y1="330" x2="${282 + i * 38}" y2="520"/>`).join('')}
        ${Array.from({ length: 4 }, (_, i) => `<line x1="268" y1="${356 + i * 42}" x2="536" y2="${356 + i * 42}"/>`).join('')}
      </g>
      <path d="M240 300 l320 0" stroke="#0a0a0c" stroke-width="10"/>
    </g>
    ${label('FLOOR MATS')}
  `,
  bearing: () => `
    <g filter="url(#shadow)">
      <circle cx="400" cy="400" r="230" fill="url(#steel)"/>
      <circle cx="400" cy="400" r="196" fill="#15161a"/>
      <circle cx="400" cy="400" r="196" fill="none" stroke="url(#gold)" stroke-width="5"/>
      <g fill="url(#steel)">
        ${Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2
          const x = 400 + Math.cos(a) * 156
          const y = 400 + Math.sin(a) * 156
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="26"/>`
        }).join('')}
      </g>
      <circle cx="400" cy="400" r="106" fill="url(#darkmetal)" stroke="#5b636d" stroke-width="5"/>
      <circle cx="400" cy="400" r="52" fill="#0b0b0c" stroke="url(#gold)" stroke-width="4"/>
    </g>
    ${label('WHEEL BEARING')}
  `,
  belt: () => `
    <g filter="url(#shadow)">
      <path d="M400 250 q170 0 170 150 t-170 150 t-170-150 t170-150z" fill="none" stroke="#1b1d21" stroke-width="46"/>
      <path d="M400 250 q170 0 170 150 t-170 150 t-170-150 t170-150z" fill="none" stroke="url(#gold)" stroke-width="8" stroke-dasharray="16 12"/>
      <circle cx="400" cy="330" r="46" fill="url(#steel)" stroke="#4a515a" stroke-width="5"/>
      <circle cx="400" cy="480" r="34" fill="url(#steel)" stroke="#4a515a" stroke-width="5"/>
      <circle cx="400" cy="330" r="16" fill="#15161a"/>
      <circle cx="400" cy="480" r="12" fill="#15161a"/>
    </g>
    ${label('TIMING BELT KIT')}
  `,
}

for (const [name, draw] of Object.entries(art)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">${frame}${draw()}</svg>`
  writeFileSync(join(outDir, `${name}.svg`), svg, 'utf8')
}

const hero = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 720" width="760" height="720" role="img">
  <defs>
    <linearGradient id="hgold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#f7e2a6"/><stop offset="0.5" stop-color="#e3b354"/><stop offset="1" stop-color="#a97a22"/>
    </linearGradient>
    <linearGradient id="hsteel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#eef1f5"/><stop offset="0.55" stop-color="#9aa3ae"/><stop offset="1" stop-color="#565d66"/>
    </linearGradient>
    <linearGradient id="hred" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff5a4a"/><stop offset="1" stop-color="#9d140d"/>
    </linearGradient>
    <radialGradient id="hglow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ff5a4a" stop-opacity="0.5"/><stop offset="1" stop-color="#ff5a4a" stop-opacity="0"/>
    </radialGradient>
    <filter id="hsoft" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="22" stdDeviation="24" flood-color="#000" flood-opacity="0.6"/>
    </filter>
  </defs>
  <circle cx="380" cy="360" r="300" fill="url(#hglow)"/>
  <g stroke="#e3b354" stroke-opacity="0.25" stroke-width="1.5" fill="none">
    <circle cx="380" cy="360" r="268"/><circle cx="380" cy="360" r="300" stroke-dasharray="6 10"/>
  </g>
  <g filter="url(#hsoft)">
    <path d="M150 470 q0-96 88-118 l70-16 q34-8 66-4 l86 12 q78 10 106 96 l14 40 q6 22-18 22 l-410 0 q-24 0-18-22z" fill="#15161a" stroke="url(#hsteel)" stroke-width="3"/>
    <path d="M250 360 q60-30 130-28 l70 4 q56 6 84 46 l-300 8z" fill="#2a2e35" stroke="#6b727c" stroke-width="2"/>
    <circle cx="270" cy="500" r="62" fill="#0c0c0e" stroke="url(#hsteel)" stroke-width="4"/>
    <circle cx="270" cy="500" r="34" fill="url(#hsteel)"/>
    <circle cx="540" cy="500" r="62" fill="#0c0c0e" stroke="url(#hsteel)" stroke-width="4"/>
    <circle cx="540" cy="500" r="34" fill="url(#hsteel)"/>
    <path d="M170 436 q130-24 300-8 l60 16" stroke="url(#hred)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="614" cy="404" r="10" fill="#ffe9c4"/>
  </g>
  <g filter="url(#hsoft)" transform="translate(486 226) rotate(18)">
    <rect x="0" y="0" width="120" height="240" rx="26" fill="url(#hgold)"/>
    <rect x="18" y="94" width="84" height="52" rx="10" fill="#15161a" opacity="0.85"/>
  </g>
  <g stroke="url(#hgold)" stroke-width="6" fill="none" opacity="0.75">
    <path d="M96 300 q34-46 84-30"/><path d="M640 300 q-30-52-84-38"/>
  </g>
</svg>`

writeFileSync(join(root, 'public', 'images', 'hero-van.svg'), hero, 'utf8')
console.log('готово:', Object.keys(art).length, 'артов и hero')
