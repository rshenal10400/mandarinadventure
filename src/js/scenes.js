/* ---------- scenes: layered SVG art with animated parts (classes are animated in app.css) ---------- */
const R = (n, f) => Array.from({ length: n }, (_, k) => f(k)).join('');
const rnd = s => { let x = Math.sin(s * 999.7) * 43758.5453; return x - Math.floor(x) };  // stable pseudo-random
/* gradient + shape helpers; u = unique id prefix so several scenes can sit on one page */
const LG = (u, id, stops, v = 1) => `<linearGradient id="${u}${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const RG = (u, id, c, a = 1) => `<radialGradient id="${u}${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".45" stop-color="${c}" stop-opacity="${a * .35}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const glow = (u, id, x, y, r, cls = '') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" fill="url(#${u}${id})"/>`;
const lantern = (u, x, y, s = 1, k = 0, col = '#d8342a') => `<g class="sway" style="animation-delay:-${(k * .7) % 3}s;transform-origin:${x}px ${y - 22 * s}px"><path d="M${x} ${y - 22 * s}v${10 * s}" stroke="#3a2416" stroke-width="${1.4 * s}"/>
${glow(u, 'lg', x, y, 30 * s, 'flick')}<rect x="${x - 6 * s}" y="${y - 13 * s}" width="${12 * s}" height="${3 * s}" rx="${1 * s}" fill="#c9962e"/><ellipse cx="${x}" cy="${y}" rx="${10 * s}" ry="${11.5 * s}" fill="${col}"/>
<path d="M${x} ${y - 11 * s}v${23 * s}M${x - 5 * s} ${y - 10 * s}q-3 ${10 * s} 0 ${20 * s}M${x + 5 * s} ${y - 10 * s}q3 ${10 * s} 0 ${20 * s}" stroke="#8e1d17" stroke-width="${.8 * s}" fill="none" opacity=".7"/>
<ellipse cx="${x - 3 * s}" cy="${y - 3 * s}" rx="${3 * s}" ry="${5 * s}" fill="#fff" opacity=".22"/><rect x="${x - 6 * s}" y="${y + 10 * s}" width="${12 * s}" height="${3 * s}" rx="${1 * s}" fill="#c9962e"/><path d="M${x} ${y + 13 * s}v${9 * s}" stroke="#e8b23a" stroke-width="${2.2 * s}"/></g>`;
const eave = (x, y, w, c = '#1c0f14') => `<path d="M${x - 8} ${y}q${w * .1} ${-4} ${w * .2} ${-12}h${w * .6 + 16}q${w * .1} 8 ${w * .2} 12z" fill="${c}"/>`;
const stars = (n, h, seed = 1) => R(n, k => `<circle class="twk" style="animation-delay:-${(rnd(k + seed) * 4).toFixed(1)}s" cx="${(rnd(k * 3 + seed) * 400).toFixed(1)}" cy="${(rnd(k * 7 + seed) * h).toFixed(1)}" r="${(.4 + rnd(k * 11 + seed) * 1.1).toFixed(2)}" fill="#fff"/>`);
const svgWrap = (u, b) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" width="100%" height="100%" aria-hidden="true" class="scene">${b}</svg>`;
const people = (y, n, seed, c = '#0d0710', sc = 1) => R(n, k => { const x = rnd(k + seed) * 420 - 10, h = (34 + rnd(k * 5 + seed) * 16) * sc; return `<g fill="${c}"><circle cx="${x}" cy="${y - h - 6 * sc}" r="${6 * sc}"/><path d="M${x - 9 * sc} ${y}q0 ${-h * .9} ${9 * sc} ${-h}q${9 * sc} ${h * .1} ${9 * sc} ${h}z"/></g>` });

const SV = {
title: u => svgWrap(u, `<defs>${LG(u, 's', [[0, '#2a0d2e'], [.45, '#8e1f2c'], [.75, '#e0592a'], [1, '#f6c45c']])}${RG(u, 'sun', '#ffd77a', .95)}${RG(u, 'lg', '#ff9d4a', .55)}${LG(u, 'h', [[0, '#f6c45c', 0], [1, '#f6c45c', .55]])}</defs>
<rect width="400" height="300" fill="url(#${u}s)"/>${stars(30, 90, 3)}${glow(u, 'sun', 200, 178, 120)}<circle cx="200" cy="178" r="46" fill="#ffe2a0"/>
<g class="drift" style="animation-duration:90s"><path d="M-40 120q60-14 120 0t140 2 160-4" stroke="#ffb27a" stroke-width="5" opacity=".35" fill="none"/><path d="M20 140q80-10 160 0t160 0" stroke="#ffcf9a" stroke-width="3" opacity=".3" fill="none"/></g>
<path d="M0 300V205l40-28 30 14 46-46 40 34 36-24 44 40 44-30 40 22 34-18 46 30v101z" fill="#5a1f33" opacity=".8"/><rect y="180" width="400" height="120" fill="url(#${u}h)"/>
<path d="M0 300V232l50-26 46 18 52-34 50 28 52-30 54 34 40-16 56 24v70z" fill="#2d0e20"/>
<g fill="#1a0713"><path d="M168 214h64l-6-6h-52z"/>${eave(174, 208, 52)}<rect x="182" y="190" width="36" height="18"/>${eave(178, 190, 44)}<rect x="188" y="174" width="24" height="16"/>${eave(183, 174, 34)}<rect x="193" y="160" width="14" height="14"/>${eave(188, 160, 24)}<path d="M200 136v24" stroke="#1a0713" stroke-width="2.5"/></g>
<g class="drift" style="animation-duration:40s">${R(5, k => `<path d="M${70 + k * 22} ${88 + rnd(k) * 20}q4-4 8 0q4-4 8 0" stroke="#2a0d1f" stroke-width="1.6" fill="none"/>`)}</g>
<path d="M-10 300c20-50 10-110 40-150 10 30 4 60 16 76 10-30 30-40 44-46-12 26-8 60 6 120z" fill="#120510"/>
${R(5, k => lantern(u, 40 + k * 80, 34 + (k % 2) * 14, 1, k))}`),

air: u => svgWrap(u, `<defs>${LG(u, 'sky', [[0, '#5d9fd6'], [.7, '#bfdcf2'], [1, '#e8f3fb']])}${LG(u, 'fl', [[0, '#c3ccd4'], [1, '#7b8792']])}${LG(u, 'rf', [[0, '#fff', .35], [1, '#fff', 0]])}${RG(u, 'lt', '#fff6dc', .8)}</defs>
<rect width="400" height="300" fill="#dde4ea"/><rect x="0" y="22" width="400" height="168" fill="url(#${u}sky)"/>
<g class="drift" style="animation-duration:120s"><g fill="#fff" opacity=".85"><ellipse cx="80" cy="90" rx="46" ry="12"/><ellipse cx="110" cy="82" rx="30" ry="12"/><ellipse cx="300" cy="62" rx="54" ry="11"/><ellipse cx="330" cy="56" rx="30" ry="10"/><ellipse cx="460" cy="100" rx="50" ry="11"/></g></g>
<path d="M0 176l60-10 50 8 70-14 80 12 60-8 80 10v16H0z" fill="#9db6c8" opacity=".7"/>
<g class="fly"><path d="M250 100l64-6 11-15 8 2-6 15 24 2v6l-24 2 6 15-8 2-11-15-64-6z" fill="#fff"/><path d="M252 101h60" stroke="#c9d6e0" stroke-width="1.5"/></g>
<rect y="172" width="400" height="16" fill="#7a8a99" opacity=".55"/>${R(7, k => `<rect x="${k * 62 - 2}" y="22" width="6" height="168" fill="#9aa8b4"/>`)}<rect y="18" width="400" height="8" fill="#9aa8b4"/><rect y="186" width="400" height="6" fill="#8a97a3"/>
<rect y="0" width="400" height="18" fill="#cfd7de"/>${R(5, k => `${glow(u, 'lt', 40 + k * 80, 10, 26)}<rect x="${26 + k * 80}" y="6" width="28" height="4" rx="2" fill="#fff"/>`)}
<rect y="192" width="400" height="108" fill="url(#${u}fl)"/><path d="M0 192h400v40H0z" fill="url(#${u}rf)" opacity=".5"/>${R(8, k => `<path d="M${200 + (k - 3.5) * 30} 192L${200 + (k - 3.5) * 120} 300" stroke="#fff" stroke-width="1" opacity=".18"/>`)}
<g fill="#4d5966">${R(2, s => R(4, k => `<rect x="${(s ? 300 : 10) + k * 22}" y="226" width="18" height="16" rx="3"/><rect x="${(s ? 300 : 10) + k * 22}" y="222" width="18" height="6" rx="2" fill="#5f6c79"/>`))}<rect x="10" y="242" width="88" height="4"/><rect x="300" y="242" width="88" height="4"/></g>`),

taxi: u => svgWrap(u, `<defs>${LG(u, 'sk', [[0, '#0d1638'], [.55, '#523a6a'], [.85, '#e27d4c'], [1, '#f6b66a']])}${RG(u, 'mn', '#fff3c8', .7)}${RG(u, 'lp', '#ffcf7a', .6)}${LG(u, 'rd', [[0, '#2a2534'], [1, '#141019']])}</defs>
<rect width="400" height="300" fill="url(#${u}sk)"/>${stars(24, 80, 9)}${glow(u, 'mn', 322, 46, 40)}<circle cx="322" cy="46" r="13" fill="#fff6d8"/>
<g fill="#3a2f55" opacity=".8">${R(14, k => { const h = 60 + rnd(k + 2) * 70; return `<rect x="${k * 30 - 6}" y="${200 - h}" width="28" height="${h}"/>` })}</g>
${R(12, k => { const h = 70 + rnd(k + 9) * 90, x = k * 34 - 4; return `<rect x="${x}" y="${208 - h}" width="31" height="${h}" fill="#141a33"/>${R(Math.floor(h / 15), j => R(3, c => rnd(k * 31 + j * 7 + c) > .45 ? `<rect class="${rnd(k + j + c) > .85 ? 'flick' : ''}" style="animation-delay:-${(rnd(j + c) * 5).toFixed(1)}s" x="${x + 4 + c * 9}" y="${214 - h + j * 15}" width="5" height="8" fill="#ffd27a" opacity="${(.55 + rnd(j * c + k) * .45).toFixed(2)}"/>` : ''))}` })}
<rect y="206" width="400" height="94" fill="url(#${u}rd)"/><g class="roll"><path d="M-60 258h520" stroke="#f2c14e" stroke-width="3" stroke-dasharray="26 22"/></g>
<path d="M0 222l200-14 200 14" stroke="#3a3346" stroke-width="2" fill="none"/>${R(4, k => `<g><path d="M${30 + k * 110} 206v-74" stroke="#2a2330" stroke-width="3"/><path d="M${30 + k * 110} 134h14" stroke="#2a2330" stroke-width="3"/>${glow(u, 'lp', 44 + k * 110, 138, 34, 'flick')}<circle cx="${44 + k * 110}" cy="137" r="3" fill="#fff1c4"/></g>`)}
<g class="streak">${R(6, k => `<path d="M${k * 80} ${232 + (k % 3) * 12}h${50 + k * 6}" stroke="${k % 2 ? '#ff4d3d' : '#fff2b0'}" stroke-width="2.5" stroke-linecap="round" opacity=".75"/>`)}</g>`),

street: u => svgWrap(u, `<defs>${LG(u, 'sk', [[0, '#0e0822'], [.6, '#3d1846'], [1, '#6a2a4c']])}${RG(u, 'lg', '#ff8a3d', .7)}${RG(u, 'wm', '#ffb35a', .5)}${LG(u, 'gr', [[0, '#3a1e20'], [1, '#120a0c']])}${LG(u, 'aw', [[0, '#d23a2c'], [1, '#8d1a14']])}</defs>
<rect width="400" height="300" fill="url(#${u}sk)"/>${stars(18, 60, 21)}
<g fill="#1c1020">${R(7, k => `<rect x="${k * 62 - 10}" y="${70 + rnd(k) * 30}" width="58" height="160"/>${eave(k * 62 - 6, 70 + rnd(k) * 30, 50, '#140a17')}`)}</g>
<path d="M0 58q100 26 200 6t200 8" stroke="#2a1a20" stroke-width="1.2" fill="none"/>${R(9, k => { const x = k * 46 + 14, y = 64 + Math.sin(k / 8 * Math.PI) * 12; return lantern(u, x, y, .85, k) })}
${R(3, k => { const x = 6 + k * 136; return `${glow(u, 'wm', x + 62, 176, 80)}<rect x="${x}" y="150" width="124" height="70" fill="#2c1719"/><rect x="${x + 6}" y="156" width="112" height="40" fill="#ffcf8a" opacity=".22"/>
<path d="M${x - 6} 150h136l-12-34H${x + 6}z" fill="url(#${u}aw)"/>${R(7, j => `<path d="M${x + j * 19} 150l${j * 2 - 6} -34" stroke="#f4e3c8" stroke-width="5" opacity=".55"/>`)}<rect x="${x - 6}" y="146" width="136" height="6" fill="#6e140f"/>
<rect x="${x + 30}" y="98" width="62" height="18" rx="3" fill="#1a0c0c" stroke="#c9962e"/><text x="${x + 61}" y="112" text-anchor="middle" font-size="12" fill="#ffd27a" font-family="'Ma Shan Zheng','Noto Sans SC',serif">${['小吃', '包子', '面条'][k]}</text>
<rect x="${x + 10}" y="196" width="104" height="10" fill="#7a5233"/><g class="steam" style="animation-delay:-${k * 1.3}s">${R(3, s => `<path d="M${x + 30 + s * 30} 192q-6-12 0-22t0-22" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".18" fill="none"/>`)}</g>
${R(4, j => `<ellipse cx="${x + 24 + j * 24}" cy="194" rx="8" ry="4" fill="#f3e6cf"/>`)}` })}
<rect y="218" width="400" height="82" fill="url(#${u}gr)"/>${R(9, k => `<ellipse class="flick" style="animation-delay:-${k * .4}s" cx="${k * 46 + 14}" cy="${246 + (k % 3) * 8}" rx="10" ry="3" fill="#ff8a3d" opacity=".25"/>`)}
${people(300, 9, 5, '#0a0509', 1.05)}`),

tea: u => svgWrap(u, `<defs>${LG(u, 'wl', [[0, '#6e4224'], [1, '#3b2114']])}${RG(u, 'win', '#ffe9b0', .9)}${RG(u, 'lg', '#ffc46a', .7)}${LG(u, 'ray', [[0, '#ffe9b0', .38], [1, '#ffe9b0', 0]])}${LG(u, 'tb', [[0, '#9a6536'], [1, '#5a3418']])}</defs>
<rect width="400" height="300" fill="url(#${u}wl)"/>${R(14, k => `<path d="M${k * 30} 0v220" stroke="#2e190d" stroke-width="1.5" opacity=".5"/>`)}
${glow(u, 'win', 305, 100, 120)}<rect x="250" y="38" width="112" height="124" fill="#f6e6bd"/>${R(6, k => `<path d="M${250 + k * 22.4} 38v124" stroke="#5a3519" stroke-width="3.5"/>`)}${R(6, k => `<path d="M250 ${38 + k * 24.8}h112" stroke="#5a3519" stroke-width="3.5"/>`)}<rect x="246" y="34" width="120" height="132" fill="none" stroke="#3e220f" stroke-width="7"/>
<path d="M250 160L170 300h210L362 160z" fill="url(#${u}ray)" opacity=".55"/>
<rect x="66" y="36" width="56" height="112" fill="#efe4c8"/><rect x="62" y="30" width="64" height="7" rx="3" fill="#5a3519"/><rect x="62" y="146" width="64" height="7" rx="3" fill="#5a3519"/><text x="94" y="104" text-anchor="middle" font-size="44" fill="#2a1a12" font-family="'Ma Shan Zheng','Noto Sans SC',serif">茶</text><circle cx="108" cy="134" r="4" fill="#b3261e"/>
<g><rect x="16" y="168" width="150" height="7" fill="#2b170c"/>${R(5, k => `<path d="M${30 + k * 28} 168q-9 0-9-10t9-11 9 11-9 10z" fill="${['#2f6b57', '#b3573a', '#d7c39b', '#2f4f6b', '#8a3b2a'][k]}"/><rect x="${25 + k * 28}" y="146" width="10" height="4" fill="#3a2416"/>`)}</g>
${lantern(u, 200, 52, 1.15, 1)}
<rect y="218" width="400" height="82" fill="#2a170d"/><path d="M0 218h400" stroke="#4a2c18" stroke-width="3"/>
<path d="M96 210h208l14 14H82z" fill="url(#${u}tb)"/><rect x="104" y="224" width="10" height="60" fill="#4a2a14"/><rect x="286" y="224" width="10" height="60" fill="#4a2a14"/>
<g><path d="M300 206q0-14 13-14t13 14z" fill="#c46b3b"/><path d="M326 198q9 0 7 8" stroke="#a8532a" stroke-width="3" fill="none"/><rect x="309" y="188" width="8" height="5" rx="2" fill="#a8532a"/><g class="steam"><path d="M313 184q-5-9 0-16t0-16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".3" fill="none"/></g>
<path d="M98 208q0-7 8-7t8 7z" fill="#f4f0e6"/><path d="M122 208q0-7 8-7t8 7z" fill="#f4f0e6"/></g>`),

hutong: u => svgWrap(u, `<defs>${LG(u, 'sk', [[0, '#3c2a54'], [.6, '#c46a5a'], [1, '#f3b072']])}${RG(u, 'lg', '#ff8a3d', .75)}${LG(u, 'wl', [[0, '#7d6c63'], [1, '#4f423c']], 0)}${LG(u, 'wr', [[0, '#4a3d37'], [1, '#6b5a51']], 0)}${LG(u, 'gd', [[0, '#5a4a44'], [1, '#2a221f']])}</defs>
<rect width="400" height="300" fill="url(#${u}sk)"/>
<path d="M0 0L140 90V250L0 300z" fill="url(#${u}wl)"/><path d="M400 0L260 90V250L400 300z" fill="url(#${u}wr)"/>
${R(10, k => `<path d="M0 ${k * 30}L140 ${90 + k * 16}" stroke="#3e322c" stroke-width="1" opacity=".55"/><path d="M400 ${k * 30}L260 ${90 + k * 16}" stroke="#2e2420" stroke-width="1" opacity=".55"/>`)}
<path d="M0 40L140 108" stroke="#2a1d18" stroke-width="10"/><path d="M400 40L260 108" stroke="#2a1d18" stroke-width="10"/>${R(8, k => `<path d="M${k * 17} ${40 + k * 8.2}v-9" stroke="#3a2a22" stroke-width="7" stroke-linecap="round"/><path d="M${400 - k * 17} ${40 + k * 8.2}v-9" stroke="#3a2a22" stroke-width="7" stroke-linecap="round"/>`)}
<rect x="140" y="88" width="120" height="162" fill="#4b3c36"/>${eave(150, 100, 100, '#2a1d18')}
<rect x="158" y="114" width="84" height="136" fill="#9b2420"/><path d="M200 114v136" stroke="#6a1612" stroke-width="2"/><rect x="158" y="114" width="84" height="136" fill="none" stroke="#d9a63a" stroke-width="3.5"/>
${R(12, k => `<circle cx="${170 + (k % 2) * 20 + (k % 4 > 1 ? 40 : 0)}" cy="${136 + Math.floor(k / 4) * 32}" r="3.2" fill="#e8b23a"/>`)}<circle cx="193" cy="186" r="5" fill="none" stroke="#e8b23a" stroke-width="2"/><circle cx="207" cy="186" r="5" fill="none" stroke="#e8b23a" stroke-width="2"/>
<rect x="166" y="94" width="68" height="14" rx="2" fill="#1e1410"/><text x="200" y="105" text-anchor="middle" font-size="10" fill="#e8b23a" font-family="'Ma Shan Zheng','Noto Sans SC',serif">八号</text>
<path d="M140 250H260L400 300H0z" fill="url(#${u}gd)"/>${R(6, k => `<path d="M${140 - k * 28} ${250 + k * 10}H${260 + k * 28}" stroke="#2a201c" stroke-width="1" opacity=".6"/>`)}
<path d="M300 0q-20 30-60 40m40-40q10 30-10 56" stroke="#1a1210" stroke-width="3" fill="none"/>${R(8, k => `<ellipse cx="${240 + rnd(k) * 70}" cy="${10 + rnd(k + 4) * 50}" rx="6" ry="3" fill="#1e1612" transform="rotate(${rnd(k) * 90} ${240 + rnd(k) * 70} ${10 + rnd(k + 4) * 50})"/>`)}
${lantern(u, 110, 118, 1.2, 0)}${lantern(u, 290, 118, 1.2, 2)}`),

station: u => svgWrap(u, `<defs>${LG(u, 'wl', [[0, '#c7d0d8'], [1, '#eef2f5']])}${LG(u, 'fl', [[0, '#a7b1ba'], [1, '#6c7782']])}${LG(u, 'sh', [[0, '#fff', .45], [1, '#fff', 0]])}${RG(u, 'amb', '#ffb22e', .5)}</defs>
<rect width="400" height="300" fill="url(#${u}wl)"/><path d="M0 60Q200-30 400 60" stroke="#8d99a5" stroke-width="10" fill="none"/>${R(9, k => `<path d="M${k * 50} 0L${k * 50} 60" stroke="#9aa6b1" stroke-width="2"/>`)}${R(5, k => `<path d="M${-20 + k * 110} 0L${40 + k * 110} 230" stroke="#fff" stroke-width="24" opacity=".12"/>`)}
<path d="M30 0l60 230M370 0l-60 230" stroke="url(#${u}sh)" stroke-width="40" opacity=".5"/>${R(4, k => `<rect x="${14 + k * 120}" y="40" width="20" height="190" fill="#b2bcc5"/><rect x="${10 + k * 120}" y="40" width="28" height="8" fill="#9aa6b1"/>`)}
${glow(u, 'amb', 200, 50, 120)}<rect x="104" y="18" width="192" height="62" rx="4" fill="#161b22" stroke="#3a4450" stroke-width="3"/>${R(4, k => `<rect class="${k === 1 ? 'flick' : ''}" x="114" y="${28 + k * 12}" width="${70 + rnd(k) * 60}" height="6" fill="#ffb22e"/><rect x="${250}" y="${28 + k * 12}" width="34" height="6" fill="#ffb22e" opacity=".8"/>`)}
<circle cx="200" cy="126" r="30" fill="#fff" stroke="#2a2f36" stroke-width="5"/>${R(12, k => `<path d="M${200 + Math.cos(k * Math.PI / 6) * 24} ${126 + Math.sin(k * Math.PI / 6) * 24}l${Math.cos(k * Math.PI / 6) * 3} ${Math.sin(k * Math.PI / 6) * 3}" stroke="#2a2f36" stroke-width="2"/>`)}<path d="M200 126V106" stroke="#2a2f36" stroke-width="3" stroke-linecap="round"/><path d="M200 126l-14 0" stroke="#2a2f36" stroke-width="3" stroke-linecap="round"/><g class="spin" style="transform-origin:200px 126px"><path d="M200 130V100" stroke="#b3261e" stroke-width="1.5"/></g>
<rect y="230" width="400" height="70" fill="url(#${u}fl)"/>${R(9, k => `<path d="M${200 + (k - 4) * 40} 230L${200 + (k - 4) * 110} 300" stroke="#fff" stroke-width="1" opacity=".22"/>`)}<path d="M0 252h400M0 274h400" stroke="#fff" stroke-width="1" opacity=".15"/>
${people(236, 10, 41, '#55606b', .55)}<rect x="0" y="236" width="400" height="5" fill="#e8b23a" opacity=".7"/>`),

train: u => svgWrap(u, `<defs>${LG(u, 'out', [[0, '#05081a'], [1, '#1d2244']])}${LG(u, 'in', [[0, '#4a3a34'], [1, '#2a1f1c']])}${RG(u, 'lamp', '#ffd98a', .55)}</defs>
<rect width="400" height="300" fill="url(#${u}in)"/><rect x="36" y="40" width="328" height="140" rx="16" fill="url(#${u}out)"/>
<g clip-path="inset(0)"><svg x="36" y="40" width="328" height="140"><g class="roll2">${R(18, k => `<circle cx="${rnd(k + 2) * 700}" cy="${70 + rnd(k + 8) * 60}" r="${1 + rnd(k) * 2}" fill="#ffd98a" opacity="${.4 + rnd(k + 5) * .5}"/>`)}${R(8, k => `<path d="M${rnd(k + 30) * 700} ${100 + rnd(k) * 30}h${30 + rnd(k) * 60}" stroke="#ffd98a" stroke-width="1" opacity=".35"/>`)}<path d="M0 118l60-20 60 14 80-26 90 22 80-12 90 18 100-20 140 24v40H0z" fill="#0a0e22"/></g>${stars(16, 60, 77)}</svg></g>
<rect x="36" y="40" width="328" height="140" rx="16" fill="none" stroke="#6a5446" stroke-width="10"/><path d="M200 40v140" stroke="#6a5446" stroke-width="7"/><path d="M42 60q40-14 80 0" stroke="#fff" stroke-width="2" opacity=".08" fill="none"/>
${glow(u, 'lamp', 200, 14, 90, 'flick')}<rect x="170" y="4" width="60" height="10" rx="5" fill="#fff1c4"/>
<rect y="214" width="400" height="86" fill="#2e211f"/><rect x="40" y="168" width="320" height="54" rx="10" fill="#7a2f33"/><rect x="40" y="168" width="320" height="10" rx="5" fill="#93403f"/><rect x="150" y="180" width="100" height="8" rx="4" fill="#a8544a"/>
<path d="M0 214h400" stroke="#4a3632" stroke-width="3"/>`),

pier: u => svgWrap(u, `<defs>${LG(u, 'sk', [[0, '#1f2a5c'], [.45, '#a8577a'], [.75, '#f19a5f'], [1, '#ffd08a']])}${RG(u, 'sun', '#ffe0a0', .9)}${LG(u, 'sea', [[0, '#f5b676'], [.3, '#a45f6e'], [1, '#203a5e']])}</defs>
<rect width="400" height="300" fill="url(#${u}sk)"/>${glow(u, 'sun', 262, 158, 110)}<circle cx="262" cy="158" r="30" fill="#ffe6ad"/>
<g class="drift" style="animation-duration:100s" fill="#ffd8b0" opacity=".45"><ellipse cx="90" cy="70" rx="60" ry="6"/><ellipse cx="320" cy="96" rx="70" ry="5"/><ellipse cx="200" cy="50" rx="40" ry="4"/></g>
<path d="M0 172l50-22 44 14 64-32 60 30 70-22 60 18 52-10v24H0z" fill="#4a3a66" opacity=".75"/><path d="M0 174l90-12 70 8 90-10 150 12v6H0z" fill="#3a2e55" opacity=".7"/>
<rect y="172" width="400" height="128" fill="url(#${u}sea)"/><g class="shim">${R(10, k => `<path d="M${236 + (rnd(k) - .5) * 40} ${180 + k * 9}h${20 + rnd(k + 1) * 40}" stroke="#ffe6ad" stroke-width="${2.5 - k * .15}" opacity="${.85 - k * .06}" stroke-linecap="round"/>`)}</g>
<g class="shim2">${R(14, k => `<path d="M${rnd(k + 9) * 380} ${190 + rnd(k + 3) * 100}h${14 + rnd(k) * 26}" stroke="#fff" stroke-width="1.2" opacity=".28"/>`)}</g>
<path d="M0 238h236l10 14H0z" fill="#6a4a2f"/>${R(9, k => `<path d="M${k * 28} 238v14" stroke="#3a2818" stroke-width="2"/><rect x="${k * 28 + 6}" y="252" width="5" height="40" fill="#3a2818"/>`)}
<g class="bob"><path d="M282 208q44 22 100 0l-12 18h-76z" fill="#2a1d14"/><path d="M330 206v-44l30 40z" fill="#f4e3c8" opacity=".9"/><path d="M328 206v-48" stroke="#2a1d14" stroke-width="2"/></g>
<g class="drift" style="animation-duration:50s">${R(3, k => `<path d="M${120 + k * 40} ${90 + k * 8}q5-5 10 0q5-5 10 0" stroke="#3a2848" stroke-width="1.6" fill="none"/>`)}</g>`),

mountain: u => svgWrap(u, `<defs>${LG(u, 'sk', [[0, '#9fbfd3'], [1, '#eef2ea']])}${LG(u, 'm1', [[0, '#a9bcb8'], [1, '#d7e0da']])}${LG(u, 'm2', [[0, '#6f8f80'], [1, '#a9bcb0']])}${LG(u, 'm3', [[0, '#3f5f4e'], [1, '#6f8a77']])}${LG(u, 'mist', [[0, '#fff', 0], [.5, '#fff', .8], [1, '#fff', 0]], 0)}</defs>
<rect width="400" height="300" fill="url(#${u}sk)"/><circle cx="90" cy="60" r="20" fill="#fffbe8" opacity=".8"/>
<path d="M0 190q20-90 40-100t26 60q14-110 40-120t30 110q20-70 36-60t20 70q20-120 44-130t34 140q14-50 30-48t22 40q20-90 40-92t38 120v100H0z" fill="url(#${u}m1)"/>
<g class="drift" style="animation-duration:70s"><rect x="-60" y="150" width="520" height="28" fill="url(#${u}mist)" opacity=".9"/></g>
<path d="M0 230q30-80 60-84t40 50q24-90 56-94t44 96q30-60 56-60t40 50q30-70 60-70t44 112H0z" fill="url(#${u}m2)"/>
<g fill="#5a3a2a"><path d="M268 118h44l-6-6h-32z"/>${eave(272, 112, 36, '#3a241a')}<rect x="280" y="112" width="28" height="12" fill="#7a2a20"/><path d="M276 124h36" stroke="#3a241a" stroke-width="2"/></g>
<g class="drift" style="animation-duration:55s;animation-direction:reverse"><rect x="-60" y="200" width="520" height="26" fill="url(#${u}mist)" opacity=".85"/></g>
<path d="M0 300V258q40-30 80-26t60 20q40-34 80-30t60 26q40-26 70-22t50 14v60z" fill="url(#${u}m3)"/>
${R(12, k => { const x = rnd(k + 4) * 400, y = 262 + rnd(k) * 20; return `<path d="M${x} ${y}l9-34 9 34z" fill="#24402f"/><path d="M${x + 2} ${y - 12}l7-26 7 26z" fill="#2f4f3c"/>` })}
<path d="M150 300q30-30 70-34t60-30" stroke="#d8c9a8" stroke-width="12" fill="none" opacity=".85"/>${R(6, k => `<path d="M${156 + k * 22} ${296 - k * 9}h14" stroke="#b8a884" stroke-width="2"/>`)}
<g class="drift" style="animation-duration:45s">${R(4, k => `<path d="M${200 + k * 24} ${70 + k * 6}q5-5 10 0q5-5 10 0" stroke="#3a4a44" stroke-width="1.4" fill="none"/>`)}</g>`),

school: u => svgWrap(u, `<defs>${LG(u, 'wl', [[0, '#efe3c8'], [1, '#e2d2b0']])}${LG(u, 'win', [[0, '#a8d4f0'], [1, '#e6f4fb']])}${LG(u, 'fl', [[0, '#b98a5a'], [1, '#8a6038']])}${LG(u, 'ray', [[0, '#fff8de', .5], [1, '#fff8de', 0]])}</defs>
<rect width="400" height="300" fill="url(#${u}wl)"/><rect y="196" width="400" height="22" fill="#cdb48a"/>
<rect x="12" y="40" width="70" height="120" fill="url(#${u}win)"/><circle cx="40" cy="120" r="26" fill="#6fa86a"/><circle cx="62" cy="104" r="20" fill="#5a9558"/><rect x="44" y="124" width="6" height="36" fill="#6a4a2a"/><path d="M47 40v120M12 100h70" stroke="#fff" stroke-width="4"/><rect x="12" y="40" width="70" height="120" fill="none" stroke="#c9b48c" stroke-width="5"/>
<path d="M12 160L0 300h140L82 160z" fill="url(#${u}ray)" opacity=".5"/>
<rect x="104" y="40" width="226" height="112" rx="4" fill="#2c5747" stroke="#8a5a33" stroke-width="8"/><text x="128" y="96" font-size="34" fill="#fff" opacity=".9" font-family="'Ma Shan Zheng','Noto Sans SC',serif">你好！</text><text x="132" y="122" font-size="13" fill="#fff" opacity=".75" font-family="sans-serif">nǐ hǎo</text>
<path d="M240 70q20 10 40 0M240 90h60M240 108h44" stroke="#fff" stroke-width="2.5" opacity=".55" fill="none" stroke-linecap="round"/><rect x="104" y="152" width="226" height="6" fill="#7a4e2a"/><rect x="290" y="146" width="14" height="5" fill="#fff"/>
<circle cx="366" cy="44" r="18" fill="#fff" stroke="#333" stroke-width="3"/><path d="M366 44V32M366 44l8 4" stroke="#333" stroke-width="2.5" stroke-linecap="round"/><g class="spin" style="transform-origin:366px 44px"><path d="M366 46V29" stroke="#b3261e" stroke-width="1"/></g>
<rect x="350" y="150" width="34" height="46" rx="3" fill="#8a5a33"/><path d="M356 150q-6-26 10-30 12 10 8 30z" fill="#4f8d4c"/>
<rect y="218" width="400" height="82" fill="url(#${u}fl)"/>${R(8, k => `<path d="M${200 + (k - 3.5) * 60} 218L${200 + (k - 3.5) * 160} 300" stroke="#6a4a2a" stroke-width="1" opacity=".35"/>`)}
${R(2, r => R(3, k => `<g opacity="${r ? 1 : .8}"><rect x="${(r ? 18 : 48) + k * (r ? 140 : 110)}" y="${r ? 236 : 206}" width="${r ? 100 : 76}" height="${r ? 12 : 9}" fill="#9a6a3c"/><rect x="${(r ? 26 : 54) + k * (r ? 140 : 110)}" y="${r ? 248 : 215}" width="6" height="${r ? 44 : 24}" fill="#6a421f"/><rect x="${(r ? 104 : 116) + k * (r ? 140 : 110)}" y="${r ? 248 : 215}" width="6" height="${r ? 44 : 24}" fill="#6a421f"/></g>`))}`),

snow: u => svgWrap(u, `<defs>${LG(u, 'sk', [[0, '#1b2440'], [.7, '#4b5f86'], [1, '#8fa3c0']])}${RG(u, 'lp', '#ffd98a', .7)}${LG(u, 'gd', [[0, '#e9eff6'], [1, '#c7d3e0']])}</defs>
<rect width="400" height="300" fill="url(#${u}sk)"/>${stars(20, 70, 51)}
<g fill="#2f3a52">${R(7, k => `<rect x="${k * 60 - 8}" y="${110 + rnd(k) * 20}" width="56" height="120"/>`)}</g>
${R(5, k => { const x = k * 85 + 4, y = 128 + (k % 2) * 18; return `<rect x="${x}" y="${y}" width="72" height="${100 - (k % 2) * 18}" fill="#3e4a62"/>${eave(x + 4, y, 64, '#2a3246')}<path d="M${x - 4} ${y - 2}q36-16 82 0l-6-10H${x + 2}z" fill="#f4f7fa"/>${R(2, j => `<rect class="${rnd(k + j) > .6 ? 'flick' : ''}" x="${x + 12 + j * 32}" y="${y + 24}" width="16" height="18" fill="#ffd98a" opacity=".85"/><path d="M${x + 10 + j * 32} ${y + 42}h20" stroke="#f4f7fa" stroke-width="3"/>`)}` })}
${R(3, k => `<path d="M${60 + k * 140} 226v-62" stroke="#1e2638" stroke-width="3"/>${glow(u, 'lp', 60 + k * 140, 162, 44, 'flick')}<circle cx="${60 + k * 140}" cy="162" r="4" fill="#fff4cc"/><path d="M${54 + k * 140} 160h12" stroke="#f4f7fa" stroke-width="3"/>`)}
<path d="M0 222q100-10 200-2t200 0V300H0z" fill="url(#${u}gd)"/>${R(12, k => `<ellipse cx="${150 + k * 9 + (k % 2) * 5}" cy="${300 - k * 6}" rx="3" ry="1.5" fill="#a9b6c6"/>`)}
<path d="M0 222q100-10 200-2t200 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`),

office: u => svgWrap(u, `<defs>${LG(u, 'wl', [[0, '#e9eef1'], [1, '#d4dce1']])}${LG(u, 'sky', [[0, '#7fb2d9'], [1, '#d6ebf7']])}${RG(u, 'mon', '#7fd0ff', .6)}${LG(u, 'fl', [[0, '#9a9da6'], [1, '#6f727b']])}</defs>
<rect width="400" height="300" fill="url(#${u}wl)"/><rect x="34" y="26" width="332" height="128" fill="url(#${u}sky)"/>
<g class="drift" style="animation-duration:140s" fill="#fff" opacity=".8"><ellipse cx="80" cy="50" rx="34" ry="8"/><ellipse cx="280" cy="40" rx="44" ry="8"/><ellipse cx="450" cy="60" rx="40" ry="7"/></g>
${R(11, k => { const h = 40 + rnd(k + 6) * 70, x = 34 + k * 31; return `<rect x="${x}" y="${154 - h}" width="27" height="${h}" fill="${['#7591a8', '#6a859b', '#8aa3b8'][k % 3]}"/>${R(Math.floor(h / 12), j => `<rect x="${x + 4}" y="${158 - h + j * 12}" width="19" height="3" fill="#cfe3f0" opacity=".6"/>`)}` })}
<path d="M200 26v128M34 90h332" stroke="#c7d2d9" stroke-width="5"/><rect x="34" y="26" width="332" height="128" fill="none" stroke="#bac6ce" stroke-width="7"/>
${R(4, k => `<rect x="${30 + k * 96}" y="4" width="60" height="6" rx="3" fill="#fff"/>`)}
<rect y="214" width="400" height="86" fill="url(#${u}fl)"/>${R(3, k => { const x = 14 + k * 132; return `<rect x="${x}" y="188" width="112" height="10" fill="#efe9dc"/><rect x="${x + 6}" y="198" width="6" height="40" fill="#8a8a8a"/><rect x="${x + 100}" y="198" width="6" height="40" fill="#8a8a8a"/>
${glow(u, 'mon', x + 56, 172, 40, 'flick')}<rect x="${x + 30}" y="152" width="52" height="34" rx="3" fill="#20262e"/><rect x="${x + 34}" y="156" width="44" height="26" fill="#3d93c6"/>${R(3, j => `<rect x="${x + 38}" y="${160 + j * 7}" width="${16 + rnd(k + j) * 20}" height="3" fill="#cfefff" opacity=".8"/>`)}<rect x="${x + 52}" y="186" width="8" height="3" fill="#20262e"/>` })}
<rect x="370" y="166" width="24" height="48" rx="3" fill="#7a6a5a"/><path d="M372 166q-10-30 10-40 18 14 10 40z" fill="#4f8d4c"/>`),

fireworks: u => svgWrap(u, `<defs>${LG(u, 'sk', [[0, '#05031a'], [.7, '#2a0f3a'], [1, '#4a1a3a']])}${RG(u, 'lg', '#ff8a3d', .7)}${RG(u, 'fw', '#fff', .5)}</defs>
<rect width="400" height="300" fill="url(#${u}sk)"/>${stars(30, 120, 61)}
${[[80, 70, '#ffd35a'], [300, 55, '#ff6b6b'], [200, 104, '#7ee0c3'], [345, 138, '#ffb3e0'], [48, 150, '#ff9b3d'], [150, 40, '#c9a2ff']].map(([x, y, c], j) => `<g class="burst" style="animation-delay:-${(j * .83).toFixed(2)}s;transform-origin:${x}px ${y}px">${glow(u, 'fw', x, y, 40)}${R(14, k => { const a = k / 14 * Math.PI * 2, r = 26 + (j % 3) * 6; return `<path d="M${(x + Math.cos(a) * 6).toFixed(1)} ${(y + Math.sin(a) * 6).toFixed(1)}L${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${(x + Math.cos(a) * (r + 5)).toFixed(1)}" cy="${(y + Math.sin(a) * (r + 5)).toFixed(1)}" r="1.8" fill="${c}"/>` })}</g>`).join('')}
<g class="drift" style="animation-duration:60s" fill="#7a5a7a" opacity=".18"><ellipse cx="120" cy="190" rx="120" ry="16"/><ellipse cx="320" cy="200" rx="110" ry="14"/></g>
<g fill="#160a12">${R(5, k => { const x = k * 90 - 10, y = 214 + (k % 2) * 8; return `<rect x="${x + 6}" y="${y}" width="${74}" height="${300 - y}"/>${eave(x + 10, y, 66, '#0e060b')}` })}</g>
<rect y="236" width="400" height="64" fill="#1e0e18"/>${R(7, k => lantern(u, 22 + k * 60, 226, .8, k))}${people(300, 12, 91, '#09040a', .95)}`),

hotel: u => svgWrap(u, `<defs>${LG(u, 'wl', [[0, '#3a2a36'], [1, '#2a1e28']])}${RG(u, 'ch', '#ffe2a8', .7)}${LG(u, 'fl', [[0, '#d8c8b0'], [1, '#8a7258']])}${LG(u, 'cp', [[0, '#8a1f24'], [1, '#5a1216']])}</defs>
<rect width="400" height="300" fill="url(#${u}wl)"/>${R(6, k => `<rect x="${k * 72 - 10}" y="0" width="28" height="220" fill="#4a3644"/><rect x="${k * 72 - 14}" y="200" width="36" height="20" fill="#5a4252"/><rect x="${k * 72 - 14}" y="0" width="36" height="14" fill="#5a4252"/>`)}
${glow(u, 'ch', 200, 46, 130, 'flick')}<path d="M200 0v20" stroke="#c9a24a" stroke-width="2"/><path d="M160 34q40 26 80 0" stroke="#c9a24a" stroke-width="3" fill="none"/><path d="M172 22q28 18 56 0" stroke="#c9a24a" stroke-width="2.5" fill="none"/>
${R(9, k => `<path d="M${164 + k * 9} ${38 + Math.abs(k - 4) * -2}v10" stroke="#ffe9b8" stroke-width="1"/><circle class="twk" style="animation-delay:-${k * .37}s" cx="${164 + k * 9}" cy="${50 - Math.abs(k - 4) * 2}" r="2.6" fill="#fff4d6"/>`)}
<rect x="20" y="70" width="96" height="140" fill="#2a1e28" stroke="#c9a24a" stroke-width="3"/><path d="M68 70v140" stroke="#c9a24a" stroke-width="2"/><rect x="28" y="78" width="80" height="12" fill="#c9a24a" opacity=".3"/>
<rect y="214" width="400" height="86" fill="url(#${u}fl)"/>${R(6, k => `<path d="M${200 + (k - 2.5) * 70} 214L${200 + (k - 2.5) * 180} 300" stroke="#fff" stroke-width="1" opacity=".25"/>`)}<path d="M150 214h100l40 86H110z" fill="url(#${u}cp)"/>
<rect x="244" y="156" width="140" height="58" fill="#6a3a24"/><rect x="238" y="148" width="152" height="10" fill="#c9a24a"/><rect x="252" y="168" width="124" height="3" fill="#c9a24a" opacity=".5"/><text x="314" y="196" text-anchor="middle" font-size="13" fill="#e8c46a" font-family="'Ma Shan Zheng','Noto Sans SC',serif">大饭店</text>
<rect x="14" y="174" width="26" height="40" rx="4" fill="#5a3a2a"/><path d="M16 174q-8-34 12-44 16 16 10 44z" fill="#3f7a48"/>`)
};
const SCENE_IDS = Object.keys(SV);
let _uid = 0;
const sceneSVG = (bg, thumb) => { const h = (SV[bg] || SV.title)((thumb ? 't' : 's') + (++_uid) + '_'); return thumb ? h.replace('xMidYMax slice', 'xMidYMid slice').replace('class="scene"', 'class="scene still"') : h };
