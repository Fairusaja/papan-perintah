/* ===== 4. FUNGSI BANTUAN ===== */
const $ = id => document.getElementById(id);
const acak = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
let ulang;                                   // untuk jam dan stopwatch
const tampil = html => { $('layar').hidden = false; $('layar').innerHTML = '<button class="tutup">✕</button>' + html; };
const besar = (judul, isi) => tampil(`<p>${judul}</p><div class="besar">${isi}</div>`);
const hidup = fn => { fn(); ulang = setInterval(fn, 100); };

/* ===== 5. SUARA (dibuat langsung oleh browser) ===== */
let audio, bunyiAktif = true;
function bunyi(nada) {
  if (!bunyiAktif) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = 'triangle';
  o.frequency.setValueAtTime(nada, t);
  g.gain.setValueAtTime(Math.max(.001, .2 * atur.volume), t);
  g.gain.exponentialRampToValueAtTime(.001, t + .4);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + .4);
}

/* ===== 6. DAFTAR PERINTAH: tambah baris untuk menambah tombol ===== */
const daftar = {
  Waktu: [
    ['Jam', () => hidup(() => besar('Sekarang', new Date().toLocaleTimeString('id-ID')))],
    ['Tanggal', () => besar('Hari ini', new Date().toLocaleDateString('id-ID', { dateStyle: 'full' }))],
    ['Stopwatch', () => { const m = Date.now(); hidup(() => besar('Tekan perintah lain untuk berhenti', ((Date.now() - m) / 1000).toFixed(1) + ' dtk')); }],
    ['Tahun baru', () => { const n = new Date(); besar('Menuju tahun baru', Math.ceil((new Date(n.getFullYear() + 1, 0, 1) - n) / 864e5) + ' hari'); }]
  ],
  Acak: [
    ['Lempar dadu', () => besar('Dadu', acak(1, 6))],
    ['Lempar koin', () => besar('Koin', acak(0, 1) ? 'Angka' : 'Gambar')],
    ['Angka acak', () => besar('1 sampai 100', acak(1, 100))],
    ['Kata sandi', () => sandi()]
  ],
  Alat: [
    ['Kalkulator', () => {
      tampil('<input id="a" type="number"><select id="op"><option>+</option><option>-</option><option>×</option><option>÷</option></select><input id="b" type="number"><div class="besar" id="hasil">0</div>');
      $('layar').oninput = () => {
        const a = +$('a').value, b = +$('b').value;
        const h = { '+': a + b, '-': a - b, '×': a * b, '÷': b ? a / b : 'Tidak bisa dibagi 0' };
        $('hasil').textContent = h[$('op').value];
      };
    }],
    ['Catatan', () => {
      tampil('<textarea id="cat" placeholder="Tulis di sini, tersimpan otomatis"></textarea>');
      try { $('cat').value = localStorage.getItem('catatan') || ''; } catch {}
      $('cat').oninput = () => { try { localStorage.setItem('catatan', $('cat').value); } catch {} };
    }]
  ],
  Seru: [
    ['Semangat', () => besar('Untukmu', ['Pelan-pelan juga maju.', 'Satu langkah dulu.', 'Error itu bagian belajar.'][acak(0, 2)])],
    ['Pesta', () => {
      besar('Hore', '🎉');
      for (let i = 0; i < 80; i++) {
        const k = document.createElement('i');
        k.className = 'kertas';
        k.style.cssText = `left:${acak(0, 98)}vw;background:hsl(${acak(0, 360)},90%,60%);animation-delay:${Math.random()}s`;
        document.body.append(k);
        setTimeout(() => k.remove(), 3600);
      }
    }]
  ]
};

/* ===== ALAT MATEMATIKA DAN LAINNYA ===== */
const N = x => Number(String(x).replace(',', '.'));
const bulat = x => +x.toFixed(6);
const deret = s => s.split(/\s+/).map(N);
// form(judul, daftar kolom, rumus): hasil dihitung otomatis saat diketik
function form(judul, kolom, rumus) {
  tampil(`<p>${judul}</p>` + kolom.map(k => `<label>${k}<input data-k type="${k.startsWith('tanggal') ? 'date' : k.startsWith('jam ') ? 'time' : 'text'}" placeholder="${k}" aria-label="${k}"></label>`).join('') + '<div id="hasil"></div>');
  $('layar').oninput = () => {
    const v = [...document.querySelectorAll('[data-k]')].map(i => i.value.trim());
    if (v.includes('')) return $('hasil').textContent = '';
    const h = String(rumus(...v));
    $('hasil').textContent = /NaN|Infinity/.test(h) ? 'Cek lagi angkanya' : h;
  };
}
function nilai(s, x = 0) {
  const t = s.replace(/,/g, '.').match(/\d+(\.\d+)?|[a-z]+|\S/g) || [];
  const F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, log: Math.log10, ln: Math.log };
  let i = 0;
  const ambil = c => t[i] === c && ++i;
  const jumlah = () => { let v = kali(); for (;;) { if (ambil('+')) v += kali(); else if (ambil('-')) v -= kali(); else return v; } };
  const kali = () => { let v = tanda(); for (;;) { if (ambil('*')) v *= tanda(); else if (ambil('/')) v /= tanda(); else return v; } };
  const tanda = () => ambil('-') ? -tanda() : pangkat();
  const pangkat = () => { const v = dasar(); return ambil('^') ? v ** tanda() : v; };
  const dasar = () => {
    const k = t[i++] || '';
    if (k === '(') { const v = jumlah(); return ambil(')') ? v : NaN; }
    if (k === 'x') return x;
    if (k === 'pi') return Math.PI;
    if (Object.hasOwn(F, k)) return F[k](dasar());
    return /^\d/.test(k) ? +k : NaN;
  };
  const v = jumlah();
  return i === t.length ? v : NaN;
}
const fpb = (a, b) => b ? fpb(b, a % b) : a;
const fakt = n => n > 1 ? n * fakt(n - 1) : 1;
const bulatPositif = (...a) => a.every(n => Number.isInteger(n) && n > 0);

daftar.Matematika = [
  ['Ilmiah', () => form('Contoh: sqrt(16)+2^3 (sudut dalam radian)', ['rumus'], s => bulat(nilai(s)))],
  ['Persamaan kuadrat', () => form('ax² + bx + c = 0', ['a','b','c'], (a,b,c) => { [a,b,c] = [a,b,c].map(N); const D = b*b - 4*a*c; return !a ? 'a tidak boleh 0' : D < 0 ? 'Tidak ada akar real' : `x₁ = ${bulat((-b + Math.sqrt(D))/(2*a))}, x₂ = ${bulat((-b - Math.sqrt(D))/(2*a))}`; })],
  ['Sistem 2 variabel', () => form('ax + by = c dan dx + ey = f', ['a','b','c','d','e','f'], (...v) => { const [a,b,c,d,e,f] = v.map(N), D = a*e - b*d; return D ? `x = ${bulat((c*e - b*f)/D)}, y = ${bulat((a*f - c*d)/D)}` : 'Tidak ada solusi tunggal'; })],
  ['Matriks 2×2', () => form('[a b; c d]', ['a','b','c','d'], (...v) => { const [a,b,c,d] = v.map(N), D = a*d - b*c; return `Determinan ${bulat(D)}` + (D ? `, invers [${[d,-b,-c,a].map(x => bulat(x/D)).join(', ')}]` : ', tanpa invers'); })],
  ['Turunan', () => form('Turunan f(x) di titik x', ['f(x), mis. x^2','x'], (f,x) => +((nilai(f, N(x) + 1e-5) - nilai(f, N(x) - 1e-5)) / 2e-5).toFixed(4))],
  ['Integral', () => form('Integral tentu f(x)', ['f(x)','dari','sampai'], (f,a,b) => { a = N(a); const h = (N(b) - a) / 200; let j = 0; for (let i = 0; i <= 200; i++) j += nilai(f, a + i*h) * (i % 200 ? (i % 2 ? 4 : 2) : 1); return +(j*h/3).toFixed(4); })],
  ['Statistik', () => form('Pisahkan angka dengan spasi', ['data'], s => { const d = deret(s).sort((a,b) => a-b), n = d.length, r = d.reduce((a,b) => a+b) / n, med = (d[(n-1)>>1] + d[n>>1]) / 2; const f = {}; d.forEach(x => f[x] = (f[x] || 0) + 1); const top = Math.max(...Object.values(f)); return `Rata-rata ${bulat(r)}, median ${med}, modus ${top > 1 ? Object.keys(f).filter(k => f[k] === top) : 'tidak ada'}, simpangan baku (populasi) ${bulat(Math.sqrt(d.reduce((a,x) => a + (x-r)**2, 0)/n))}`; })],
  ['FPB & KPK', () => form('Dua bilangan bulat positif', ['a','b'], (a,b) => { a = N(a); b = N(b); return bulatPositif(a,b) ? `FPB ${fpb(a,b)}, KPK ${a*b/fpb(a,b)}` : NaN; })],
  ['Faktor prima', () => form('Bilangan 2 sampai 1 triliun', ['n'], s => { let n = N(s); if (!bulatPositif(n) || n < 2 || n > 1e12) return NaN; const h = []; for (let p = 2; p*p <= n; p++) while (n % p === 0) { h.push(p); n /= p; } if (n > 1) h.push(n); return h.join(' × '); })],
  ['Kombinasi', () => form('n dan r (n maks. 170)', ['n','r'], (n,r) => { n = N(n); r = N(r); return Number.isInteger(n) && Number.isInteger(r) && r >= 0 && r <= n && n <= 170 ? `C = ${Math.round(fakt(n)/fakt(r)/fakt(n-r))}, P = ${Math.round(fakt(n)/fakt(n-r))}` : NaN; })],
  ['Pythagoras', () => form('Sisi miring dari a dan b', ['a','b'], (a,b) => bulat(Math.hypot(N(a), N(b))))],
  ['Lingkaran & bola', () => form('Jari-jari', ['r'], s => { const r = N(s), p = Math.PI; return `Keliling ${bulat(2*p*r)}, luas ${bulat(p*r*r)}, volume bola ${bulat(4/3*p*r**3)}`; })],
  ['Basis bilangan', () => form('Dari desimal', ['bilangan bulat'], s => { const n = N(s); return Number.isInteger(n) ? `Biner ${n.toString(2)}, oktal ${n.toString(8)}, heksa ${n.toString(16).toUpperCase()}` : NaN; })]
];
daftar.Lainnya = [
  ['Persen & diskon', () => form('Harga dan diskon', ['harga','diskon %'], (h,d) => `Bayar ${bulat(N(h)*(1 - N(d)/100))}, hemat ${bulat(N(h)*N(d)/100)}`)],
  ['Cicilan', () => form('Bunga tetap (anuitas) per tahun', ['pinjaman','bunga %','bulan'], (p,i,n) => { p = N(p); i = N(i)/1200; n = N(n); return Math.round(i ? p*i/(1 - (1+i)**-n) : p/n).toLocaleString('id-ID') + ' per bulan'; })],
  ['Umur', () => form('Tanggal lahir', ['tanggal lahir'], t => { const l = new Date(t), h = new Date(); let u = h.getFullYear() - l.getFullYear(); if (h < new Date(h.getFullYear(), l.getMonth(), l.getDate())) u--; return u + ' tahun'; })],
  ['Hitung kata', () => form('Tempel teksmu', ['teks'], s => `${s.split(/\s+/).length} kata, ${s.length} karakter`)]
];

/* ===== TABEL PERIODIK DAN CAMPUR ATOM ===== */
const simbol = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const nama = 'Hidrogen Helium Litium Berilium Boron Karbon Nitrogen Oksigen Fluor Neon Natrium Magnesium Aluminium Silikon Fosfor Belerang Klor Argon Kalium Kalsium Skandium Titanium Vanadium Kromium Mangan Besi Kobalt Nikel Tembaga Seng Galium Germanium Arsen Selenium Bromin Kripton Rubidium Stronsium Itrium Zirkonium Niobium Molibdenum Teknesium Rutenium Rodium Paladium Perak Kadmium Indium Timah Antimon Telurium Iodin Xenon Sesium Barium Lantanum Serium Praseodimium Neodimium Prometium Samarium Europium Gadolinium Terbium Disprosium Holmium Erbium Tulium Iterbium Lutesium Hafnium Tantalum Wolfram Renium Osmium Iridium Platina Emas Raksa Talium Timbal Bismut Polonium Astatin Radon Fransium Radium Aktinium Torium Protaktinium Uranium Neptunium Plutonium Amerisium Kurium Berkelium Kalifornium Einsteinium Fermium Mendelevium Nobelium Lawrensium Ruterfordium Dubnium Seaborgium Bohrium Hasium Meitnerium Darmstadtium Roentgenium Kopernisium Nihonium Flerovium Moskovium Livermorium Tenesin Oganeson'.split(' ');
const massa = '1.008 4.003 6.94 9.012 10.81 12.01 14.01 16.00 19.00 20.18 22.99 24.31 26.98 28.09 30.97 32.06 35.45 39.95 39.10 40.08 44.96 47.87 50.94 52.00 54.94 55.85 58.93 58.69 63.55 65.38 69.72 72.63 74.92 78.97 79.90 83.80 85.47 87.62 88.91 91.22 92.91 95.95 [98] 101.1 102.9 106.4 107.9 112.4 114.8 118.7 121.8 127.6 126.9 131.3 132.9 137.3 138.9 140.1 140.9 144.2 [145] 150.4 152.0 157.3 158.9 162.5 164.9 167.3 168.9 173.0 175.0 178.5 180.9 183.8 186.2 190.2 192.2 195.1 197.0 200.6 204.4 207.2 209.0 [209] [210] [222] [223] [226] [227] 232.0 231.0 238.0 [237] [244] [243] [247] [247] [251] [252] [257] [258] [259] [266] [267] [268] [269] [270] [269] [278] [281] [282] [285] [286] [289] [290] [293] [294] [294]'.split(' ');
function posisi(z) {                          // [baris, kolom]
  if (z < 3) return [1, z === 1 ? 1 : 18];
  if (z < 11) return [2, z < 5 ? z - 2 : z + 8];
  if (z < 19) return [3, z < 13 ? z - 10 : z];
  if (z < 55) return z < 37 ? [4, z - 18] : [5, z - 36];
  if (z > 56 && z < 72) return [9, z - 54];
  if (z > 88 && z < 104) return [10, z - 86];
  return z < 87 ? [6, z < 57 ? z - 54 : z - 68] : [7, z < 89 ? z - 86 : z - 100];
}
let tabung = {};
const urai = f => { const o = {}; for (const [, s, n] of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) o[s] = (o[s] || 0) + (+n || 1); return o; };
const kunci = o => Object.keys(o).sort().map(s => s + o[s]).join();
const senyawa = {};
'H2:Gas hidrogen,O2:Gas oksigen,O3:Ozon,N2:Gas nitrogen,H2O:Air,H2O2:Hidrogen peroksida,CO:Karbon monoksida,CO2:Karbon dioksida,CH4:Metana,C2H6O:Etanol atau dimetil eter,C6H12O6:Glukosa atau fruktosa,CH3COOH:Asam asetat (cuka),NH3:Amonia,HCl:Asam klorida,H2SO4:Asam sulfat,HNO3:Asam nitrat,H3PO4:Asam fosfat,NaCl:Garam dapur,NaOH:Natrium hidroksida,KOH:Kalium hidroksida,KCl:Kalium klorida,NaHCO3:Soda kue,CaCO3:Kalsium karbonat (kapur),CaO:Kapur tohor,CaCl2:Kalsium klorida,MgO:Magnesium oksida,MgCl2:Magnesium klorida,Fe2O3:Karat besi,Al2O3:Alumina,SiO2:Silika (pasir),SO2:Belerang dioksida,NO2:Nitrogen dioksida,N2O:Gas tertawa,CuO:Tembaga oksida,ZnO:Seng oksida'.split(',').forEach(x => { const [f, n] = x.split(':'); senyawa[kunci(urai(f))] = [f, n]; });
const tulisIsi = () => $('isi').textContent = Object.entries(tabung).map(([s, n]) => `${n} ${s}`).join(' + ') || 'Tabung masih kosong.';
simbol.forEach((s, i) => {
  const b = document.createElement('button'), [r, c] = posisi(i + 1);
  b.innerHTML = `<small>${i + 1}</small>${s}`;
  b.title = nama[i];
  b.style.cssText = `grid-area:${r}/${c};--w:hsl(${c * 20},80%,75%)`;
  b.onclick = () => {
    tabung[s] = (tabung[s] || 0) + 1; tulisIsi(); bunyi(300 + i * 6);
    clearInterval(ulang); $('layar').oninput = null;
    besar(`${i + 1}. ${nama[i]}, massa ${massa[i]}`, s);
  };
  $('tabel').append(b);
});
$('kosong').onclick = () => { tabung = {}; tulisIsi(); $('layar').hidden = true; };
$('campur').onclick = () => {
  clearInterval(ulang); $('layar').oninput = null;
  const h = senyawa[kunci(tabung)];
  bunyi(h ? 880 : 180);
  tampil(`<div class="labu">${h ? '🧪' : '🤔'}</div><div class="besar">${h ? h[0] : 'Belum dikenal'}</div><p>${h ? h[1] : 'Kombinasi ini tidak ada di daftar simulasi. Coba jumlah atom lain.'}</p>`);
};
document.addEventListener('click', e => { if (e.target.closest('.tutup')) { $('layar').hidden = true; clearInterval(ulang); } });

/* ===== TAHAP 2 ===== */
const r8 = x => +x.toPrecision(8);
// tombol pilihan di layar, lalu buka form-nya
function pilih(judul, opsi) {
  tampil(`<p>${judul}</p>` + Object.keys(opsi).map(k => `<button data-o="${k}">${k}</button> `).join(''));
  document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => opsi[b.dataset.o]());
}
const bangun = data => Object.fromEntries(Object.entries(data).map(([n, [kolom, teks, f]]) => [n, () => form(`${n}\n${teks}`, kolom, (...v) => {
  const a = v.map(N); if (a.some(x => !(x > 0))) return NaN;
  const [x, y] = f(...a); return Number.isFinite(x + y) ? `${teks.split(', ')[0].split('=')[0]}= ${r8(x)}\n${teks.split(', ')[1].split('=')[0]}= ${r8(y)}` : NaN;
})]));
const P = Math.PI;
const datar = bangun({
  'Persegi': [['sisi'], 'L = s², K = 4s', s => [s*s, 4*s]],
  'Persegi panjang': [['p','l'], 'L = p × l, K = 2(p + l)', (p,l) => [p*l, 2*(p+l)]],
  'Segitiga': [['a','b','c'], 'L = rumus Heron, K = a + b + c', (a,b,c) => { const s = (a+b+c)/2; return [s > Math.max(a,b,c) ? Math.sqrt(s*(s-a)*(s-b)*(s-c)) : NaN, 2*s]; }],
  'Trapesium': [['sejajar a','sejajar b','tinggi','kaki 1','kaki 2'], 'L = (a + b)t / 2, K = jumlah sisi', (a,b,t,c,d) => [(a+b)*t/2, a+b+c+d]],
  'Lingkaran': [['r'], 'L = πr², K = 2πr', r => [P*r*r, 2*P*r]]
});
const ruang = bangun({
  'Kubus': [['sisi'], 'V = s³, LP = 6s²', s => [s**3, 6*s*s]],
  'Balok': [['p','l','t'], 'V = plt, LP = 2(pl + pt + lt)', (p,l,t) => [p*l*t, 2*(p*l+p*t+l*t)]],
  'Tabung': [['r','t'], 'V = πr²t, LP = 2πr(r + t)', (r,t) => [P*r*r*t, 2*P*r*(r+t)]],
  'Kerucut': [['r','t'], 'V = πr²t/3, LP = πr(r + garis pelukis)', (r,t) => [P*r*r*t/3, P*r*(r + Math.hypot(r,t))]],
  'Bola': [['r'], 'V = 4πr³/3, LP = 4πr²', r => [4*P*r**3/3, 4*P*r*r]],
  'Limas persegi': [['sisi','t'], 'V = s²t/3, LP = alas + 4 segitiga', (s,t) => [s*s*t/3, s*s + 2*s*Math.hypot(s/2,t)]]
});
const pecah = s => { const [a, b = '1'] = s.split('/'); return [N(a), N(b)]; };
const romawi = n => [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((h,[v,h2]) => { while (n >= v) { h += h2; n -= v; } return h; }, '');
daftar.Matematika.push(
  ['Pecahan', () => form('Contoh: 1/2  +  3/4', ['a/b','+ - x :','c/d'], (p, op, q) => {
    const [a,b] = pecah(p), [c,d] = pecah(q), h = { '+': [a*d+c*b, b*d], '-': [a*d-c*b, b*d], 'x': [a*c, b*d], ':': [a*d, b*c] }[op];
    if (!h || !b || !d || !h[1] || ![a,b,c,d].every(Number.isInteger)) return NaN;
    const g = Math.abs(fpb(h[0], h[1])) * Math.sign(h[1]);
    return `${h[0]}/${h[1]} = ${h[0]/g}/${h[1]/g}`;
  })],
  ['Akar', () => form('Akar pangkat n dari x', ['x','n'], (x,n) => { x = N(x); n = N(n); const h = x < 0 && n % 2 ? -((-x) ** (1/n)) : x ** (1/n); return r8(h); })],
  ['Pangkat', () => form('a pangkat b', ['a','b'], (a,b) => r8(N(a) ** N(b)))],
  ['Cek prima', () => form('Bilangan bulat (maks. 1 triliun)', ['n'], s => { const n = N(s); if (!Number.isInteger(n) || n < 0 || n > 1e12) return NaN; if (n < 2) return 'Bukan prima'; for (let p = 2; p*p <= n; p++) if (n % p === 0) return `Bukan prima, habis dibagi ${p}`; return 'Bilangan prima'; })],
  ['Faktorial', () => form('n! (0 sampai 500)', ['n'], s => { const n = N(s); if (!Number.isInteger(n) || n < 0 || n > 500) return NaN; let h = 1n; for (let i = 2n; i <= BigInt(n); i++) h *= i; return h.toString(); })],
  ['Persamaan linear', () => form('ax + b = c', ['a','b','c'], (a,b,c) => N(a) ? `x = (${c} - ${b}) / ${a}\n= ${r8((N(c)-N(b))/N(a))}` : 'a tidak boleh 0')],
  ['Bangun datar', () => pilih('Pilih bangun', datar)],
  ['Bangun ruang', () => pilih('Pilih bangun', ruang)],
  ['Romawi', () => form('Angka 1-3999 atau huruf Romawi', ['angka / Romawi'], s => { const n = N(s); if (Number.isInteger(n)) return n > 0 && n < 4000 ? romawi(n) : NaN; const t = s.toUpperCase(); for (let i = 1; i < 4000; i++) if (romawi(i) === t) return i; return 'Angka Romawi tidak valid'; })]
);

// [nama, rumus, kolom, substitusi, hitung, satuan]
daftar.Sains = [
  ['Kecepatan','v = s / t',['s (m)','t (s)'],'{0} / {1}',(s,t)=>s/t,'m/s'],
  ['Jarak','s = v × t',['v (m/s)','t (s)'],'{0} × {1}',(v,t)=>v*t,'m'],
  ['Waktu tempuh','t = s / v',['s (m)','v (m/s)'],'{0} / {1}',(s,v)=>s/v,'s'],
  ['Gaya','F = m × a',['m (kg)','a (m/s²)'],'{0} × {1}',(m,a)=>m*a,'N'],
  ['Usaha','W = F × s (searah)',['F (N)','s (m)'],'{0} × {1}',(F,s)=>F*s,'J'],
  ['Daya','P = W / t',['W (J)','t (s)'],'{0} / {1}',(W,t)=>W/t,'W'],
  ['Energi kinetik','Ek = ½mv²',['m (kg)','v (m/s)'],'½ × {0} × {1}²',(m,v)=>m*v*v/2,'J'],
  ['Energi potensial','Ep = mgh (g = 9,8)',['m (kg)','h (m)'],'{0} × 9.8 × {1}',(m,h)=>m*9.8*h,'J'],
  ['Massa jenis','ρ = m / V',['m (kg)','V (m³)'],'{0} / {1}',(m,V)=>m/V,'kg/m³'],
  ['Tekanan','p = F / A',['F (N)','A (m²)'],'{0} / {1}',(F,A)=>F/A,'Pa'],
  ['Daya listrik','P = V × I',['V (volt)','I (ampere)'],'{0} × {1}',(V,I)=>V*I,'W'],
  ['Gelombang','λ = v / f',['v (m/s)','f (Hz)'],'{0} / {1}',(v,f)=>v/f,'m'],
  ['Lensa','s\' = f × s / (s − f)',['f (cm, cembung +)','s (cm)'],'{0} × {1} / ({1} − {0})',(f,s)=>f*s/(s-f),'cm']
].map(([n, rumus, kolom, sub, f, sat]) => [n, () => form(rumus, kolom, (...v) => {
  const a = v.map(N), h = f(...a);
  if (!Number.isFinite(h)) return NaN;
  return `${rumus}\n= ${sub.replace(/\{(\d)\}/g, (_, i) => a[i])}\n= ${r8(h)} ${sat}` + (n === 'Gelombang' ? `\nPeriode T = 1/f = ${r8(1/a[1])} s` : '');
})]);
daftar.Sains.push(['Hukum Ohm', () => {
  tampil('<p>V = I × R. Isi dua, kosongkan satu.</p><input id="oV" placeholder="V (volt)"><input id="oI" placeholder="I (ampere)"><input id="oR" placeholder="R (ohm)"><div id="hasil"></div>');
  $('layar').oninput = () => {
    const [V, I, R] = ['oV','oI','oR'].map(id => $(id).value.trim() === '' ? null : N($(id).value));
    if ([V,I,R].filter(x => x === null).length !== 1) return $('hasil').textContent = '';
    const h = V === null ? I*R : I === null ? V/R : V/I;
    $('hasil').textContent = Number.isFinite(h) ? `${V === null ? 'V' : I === null ? 'I' : 'R'} = ${r8(h)}` : 'Cek lagi angkanya';
  };
}]);

/* Konversi: faktor ke satuan dasar */
const satuan = {
  panjang: { m:1, km:1000, cm:.01, mm:.001, inci:.0254, kaki:.3048, yard:.9144, mil:1609.344 },
  berat: { kg:1, g:.001, mg:1e-6, ton:1000, ons:.1, pon:.45359237 },
  luas: { 'm²':1, 'cm²':1e-4, 'km²':1e6, hektar:1e4, are:100, acre:4046.8564224 },
  volume: { L:1, mL:.001, 'm³':1000, 'galon AS':3.785411784, 'cup AS':.2365882365 },
  kecepatan: { 'm/s':1, 'km/jam':1/3.6, mph:.44704, knot:1852/3600 },
  'data (KB = 1000, KiB = 1024)': { byte:1, bit:.125, KB:1e3, MB:1e6, GB:1e9, TB:1e12, KiB:1024, MiB:1024**2, GiB:1024**3, TiB:1024**4 },
  energi: { J:1, kJ:1000, kal:4.184, kkal:4184, Wh:3600, kWh:3.6e6 },
  sudut: { derajat:1, radian:180/Math.PI, gradian:.9, putaran:360 },
  tekanan: { Pa:1, kPa:1000, bar:1e5, atm:101325, mmHg:133.322387415, psi:6894.757293 },
  suhu: { '°C':0, '°F':0, K:0 }
};
function suhu(x, a, b) {
  const c = a === '°F' ? (x-32)*5/9 : a === 'K' ? x-273.15 : x;
  return c < -273.15 ? NaN : b === '°F' ? c*9/5+32 : b === 'K' ? c+273.15 : c;
}
daftar.Konversi = Object.entries(satuan).map(([n, u]) => ['Konversi ' + n.split(' ')[0], () => {
  const opsi = Object.keys(u).map(k => `<option>${k}</option>`).join('');
  tampil(`<p>Konversi ${n}</p><input id="kv" placeholder="nilai"><br><select id="dari">${opsi}</select> ke <select id="ke">${opsi}</select><div id="hasil"></div>`);
  $('ke').selectedIndex = 1;
  $('layar').oninput = () => {
    const x = N($('kv').value), a = $('dari').value, b = $('ke').value;
    const h = n === 'suhu' ? suhu(x, a, b) : x * u[a] / u[b];
    $('hasil').textContent = $('kv').value.trim() && Number.isFinite(h) ? `${r8(h)} ${b}` : '';
  };
}]);

/* ===== KIMIA ===== */
const Ar = s => parseFloat(massa[simbol.indexOf(s)].replace('[', ''));
function atom(f) {                       // "Ca(OH)2" -> {Ca:1, O:2, H:2}
  const t = f.match(/[A-Z][a-z]?|\d+|\(|\)/g) || [], st = [{}];
  if (!f || t.join('') !== f) throw 0;
  for (let i = 0; i < t.length;) {
    const k = t[i++]; let g;
    if (k === '(') { st.push({}); continue; }
    if (k === ')') { if (st.length < 2) throw 0; g = st.pop(); }
    else { if (!simbol.includes(k)) throw 0; g = { [k]: 1 }; }
    const n = /^\d+$/.test(t[i]) ? +t[i++] : 1;
    for (const s in g) st[st.length-1][s] = (st[st.length-1][s] || 0) + g[s]*n;
  }
  if (st.length !== 1) throw 0;
  return st[0];
}
const Mr = f => Object.entries(atom(f)).reduce((j, [s, n]) => j + Ar(s)*n, 0);
function setara(teks) {
  const [ki, ka, lebih] = teks.replace(/\s/g, '').split(/->|=|→/);
  if (!ka || lebih !== undefined) throw 0;
  const R = ki.split('+'), zat = [...R, ...ka.split('+')], a = zat.map(atom), n = zat.length;
  const M = [...new Set(a.flatMap(Object.keys))].map(u => a.map((x, j) => (x[u] || 0) * (j < R.length ? 1 : -1)));
  const pivot = [];
  for (let c = 0, r = 0; c < n && r < M.length; c++) {
    const p = M.findIndex((b, i) => i >= r && Math.abs(b[c]) > 1e-9);
    if (p < 0) continue;
    [M[r], M[p]] = [M[p], M[r]];
    M[r] = M[r].map(x => x / M[r][c]);
    M.forEach((b, i) => { if (i !== r) M[i] = b.map((x, j) => x - b[c]*M[r][j]); });
    pivot.push(c); r++;
  }
  const bebas = [...Array(n).keys()].filter(c => !pivot.includes(c));
  if (bebas.length !== 1) throw 0;
  const v = Array(n).fill(0); v[bebas[0]] = 1;
  pivot.forEach((c, i) => v[c] = -M[i][bebas[0]]);
  for (let k = 1; k <= 1000; k++) {
    const w = v.map(x => x*k);
    if (w.every(x => x > 1e-9 && Math.abs(x - Math.round(x)) < 1e-6)) {
      const tulis = (z, i) => (Math.round(w[i]) > 1 ? Math.round(w[i]) + ' ' : '') + z;
      const s = zat.map(tulis);
      return s.slice(0, R.length).join(' + ') + ' → ' + s.slice(R.length).join(' + ');
    }
  }
  throw 0;
}
const aman = f => (...v) => { try { return f(...v); } catch { return 'Cek penulisan (huruf besar/kecil berpengaruh)'; } };
// rumus: [nama, kategori, deskripsi]
const ensiklopedia = {
  H2O:['Air','Oksida','Pelarut penting bagi makhluk hidup.'], CO2:['Karbon dioksida','Oksida','Dipakai tumbuhan saat fotosintesis.'],
  NaCl:['Natrium klorida','Garam','Komponen utama garam dapur.'], CO:['Karbon monoksida','Oksida','Gas beracun dari pembakaran tidak sempurna.'],
  CH4:['Metana','Hidrokarbon','Komponen utama gas alam.'], NH3:['Amonia','Basa','Bahan baku pupuk.'],
  HCl:['Hidrogen klorida','Asam','Larutannya disebut asam klorida.'], H2SO4:['Asam sulfat','Asam','Asam kuat yang banyak dipakai industri.'],
  NaOH:['Natrium hidroksida','Basa','Basa kuat, dipakai membuat sabun.'], NaHCO3:['Natrium bikarbonat','Garam','Dikenal sebagai soda kue.'],
  CaCO3:['Kalsium karbonat','Garam','Penyusun utama batu kapur.'], SiO2:['Silikon dioksida','Oksida','Penyusun utama pasir kuarsa.'],
  Fe2O3:['Besi(III) oksida','Oksida','Berkaitan dengan karat besi.'], O3:['Ozon','Unsur','Lapisannya menyerap sinar UV.']
};
function detail(f) {
  const [nm, kat, des] = ensiklopedia[f], a = atom(f);
  tampil(`<div class="besar">${f}</div><p><b>${nm}</b> (${kat})</p><p>${des}</p><p>${Object.keys(a).map(s => `${s}: nomor atom ${simbol.indexOf(s)+1}`).join('<br>')}</p><p>Rasio ${Object.keys(a).join(':')} = ${Object.values(a).join(':')}</p><button id="lihat">Lihat di Tabel Periodik</button> <button id="masuk">Masukkan ke Simulasi</button>`);
  $('lihat').onclick = () => {
    const sel = document.querySelectorAll('#tabel button');
    sel.forEach((b, i) => b.classList.toggle('sorot', simbol[i] in a));
    $('layar').hidden = true; $('kimia').scrollIntoView();
  };
  $('masuk').onclick = () => { tabung = { ...a }; tulisIsi(); $('layar').hidden = true; $('kimia').scrollIntoView(); };
}
daftar.Kimia = [
  ['Ensiklopedia', () => pilih('Pilih senyawa', Object.fromEntries(Object.keys(ensiklopedia).map(f => [f, () => detail(f)])))],
  ['Info unsur', () => form('Simbol, nama, atau nomor atom', ['unsur'], s => { const q = s.toLowerCase(), i = simbol.findIndex((x, i) => x.toLowerCase() === q || nama[i].toLowerCase() === q || String(i+1) === q); if (i < 0) return 'Tidak ditemukan'; const [b, k] = posisi(i+1); return `${nama[i]} (${simbol[i]})\nNomor atom ${i+1}, massa ${massa[i]}\n${b > 8 ? `Periode ${b-3}, ${b === 9 ? 'lantanida' : 'aktinida'}` : `Periode ${b}, golongan ${k}`}`; })],
  ['Massa molar & rumus', () => form('Contoh: Ca(OH)2', ['rumus'], aman(f => Object.entries(atom(f)).map(([s, n]) => `${nama[simbol.indexOf(s)]}: ${n} × ${Ar(s)}`).join('\n') + `\nTotal = ${r8(Mr(f))} g/mol`))],
  ['Mol', () => form('n = massa / Mr', ['rumus','massa (g)'], aman((f, m) => { const n = N(m)/Mr(f); return n >= 0 ? `n = ${m} / ${r8(Mr(f))} = ${r8(n)} mol\nJumlah partikel ${(n*6.02214076e23).toExponential(4)}` : NaN; }))],
  ['Molaritas', () => form('M = mol zat terlarut / liter larutan', ['rumus zat terlarut','massa (g)','volume larutan (L)'], aman((f, m, V) => { const n = N(m)/Mr(f); return n >= 0 && N(V) > 0 ? `mol = ${r8(n)}\nM = ${r8(n/N(V))} mol/L` : NaN; }))],
  ['Setarakan reaksi', () => form('Contoh: H2 + O2 -> H2O\nHanya menyetarakan atom, tidak membuktikan reaksinya terjadi.', ['persamaan'], aman(setara))]
];

/* ===== TAHAP 3 ===== */
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const muat = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const pilihan = a => a[acak(0, a.length - 1)];
const baris = s => s.split(/\n|,/).map(x => x.trim()).filter(Boolean);
// dua kotak teks + tombol aksi
function olah(judul, aksi) {
  tampil(`<p>${judul}</p><textarea id="masuk" aria-label="input"></textarea><div>${Object.keys(aksi).map(k => `<button data-a="${k}">${k}</button> `).join('')}</div><textarea id="keluar" readonly aria-label="hasil"></textarea>`);
  document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    try { $('keluar').value = aksi[b.dataset.a]($('masuk').value); } catch { $('keluar').value = 'Input tidak valid'; }
  });
}
function pratinjau(judul, ubah) {
  tampil(`<p>${judul}</p><textarea id="masuk" aria-label="input"></textarea><iframe id="lihatan" sandbox="" title="pratinjau" style="width:100%;background:#fff"></iframe>`);
  $('masuk').oninput = () => $('lihatan').srcdoc = ubah($('masuk').value);
}
const md = s => esc(s).replace(/^### (.*)$/gm, '<h3>$1</h3>').replace(/^## (.*)$/gm, '<h2>$1</h2>').replace(/^# (.*)$/gm, '<h1>$1</h1>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/^- (.*)$/gm, '<li>$1</li>').replace(/\n/g, '<br>');

function todo() {
  const d = muat('pp-todo', []);
  const ubah = () => { simpan('pp-todo', d); gambar(); };
  const gambar = () => {
    tampil(`<input id="baru" placeholder="Tugas baru"><button id="tambah">Tambah</button><p>${d.filter(t => t.ok).length} / ${d.length} selesai</p><progress max="${d.length || 1}" value="${d.filter(t => t.ok).length}"></progress>` + d.map((t, i) => `<p><input type="checkbox" data-c="${i}" ${t.ok ? 'checked' : ''}> ${esc(t.teks)} <button data-h="${i}">Hapus</button></p>`).join('') + '<button id="semua">Hapus semua</button>');
    $('tambah').onclick = () => { if ($('baru').value.trim()) { d.push({ teks: $('baru').value.trim(), ok: false }); ubah(); } };
    document.querySelectorAll('[data-c]').forEach(c => c.onchange = () => { d[c.dataset.c].ok = c.checked; ubah(); });
    document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { d.splice(b.dataset.h, 1); ubah(); });
    $('semua').onclick = () => { d.length = 0; ubah(); };
  };
  gambar();
}
daftar.Produktivitas = [
  ['To-do list', todo],
  ['Penghitung teks', () => olah('Kata, karakter, baris', { Hitung: s => `Kata: ${(s.match(/\S+/g) || []).length}\nKarakter: ${s.length}\nTanpa spasi: ${s.replace(/\s/g, '').length}\nBaris: ${s.split('\n').length}` })],
  ['Olah teks', () => olah('Ubah teks', { BESAR: s => s.toUpperCase(), kecil: s => s.toLowerCase(), Judul: s => s.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()), Balik: s => [...s].reverse().join(''), 'Rapikan spasi': s => s.replace(/[ \t]+/g, ' ').trim() })],
  ['Progres', () => form('Persentase progres', ['tercapai','target'], (a, b) => `${r8(N(a) / N(b) * 100)}%`)]
];
daftar.Developer = [
  ['JSON', () => olah('Format dan validasi JSON', { Rapikan: s => JSON.stringify(JSON.parse(s), null, 2), Padatkan: s => JSON.stringify(JSON.parse(s)), Validasi: s => (JSON.parse(s), 'JSON valid') })],
  ['Base64', () => olah('Base64 (UTF-8)', { Encode: s => btoa(String.fromCharCode(...new TextEncoder().encode(s))), Decode: s => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s), c => c.charCodeAt(0))) })],
  ['URL', () => olah('URL encoder', { Encode: encodeURIComponent, Decode: decodeURIComponent })],
  ['HTML entity', () => olah('HTML entity', { Encode: esc, Decode: s => new DOMParser().parseFromString(s.replace(/</g, '&lt;'), 'text/html').documentElement.textContent })],
  ['Preview HTML', () => pratinjau('Tulis HTML (script tidak dijalankan)', s => s)],
  ['Preview Markdown', () => pratinjau('Markdown dasar: #, **tebal**, *miring*, - daftar', md)],
  ['Warna', () => {
    tampil('<input id="pw" type="color" value="#7c6cf2"> <input id="hx" placeholder="#7c6cf2 atau 124,108,242"><div id="hasil"></div>');
    const isi = v => {
      let h = /^#?[0-9a-f]{6}$/i.test(v) ? v.replace('#', '') : null;
      const c = v.split(',').map(Number);
      if (!h && c.length === 3 && c.every(n => Number.isInteger(n) && n >= 0 && n < 256)) h = c.map(n => n.toString(16).padStart(2, '0')).join('');
      $('hasil').textContent = h ? `HEX #${h}\nRGB ${[0,2,4].map(i => parseInt(h.slice(i, i+2), 16))}` : '';
    };
    $('pw').oninput = () => isi($('pw').value); $('hx').oninput = () => isi($('hx').value.trim());
  }],
  ['Palet warna', () => { const h = acak(0, 359); tampil('<p>Palet acak</p>' + [0,30,60,180,210].map(d => `<p style="background:hsl(${(h+d)%360},70%,60%);color:#111">hsl(${(h+d)%360}, 70%, 60%)</p>`).join('')); }],
  ['Generator CSS', () => pilih('Pilih jenis', Object.fromEntries(Object.entries({
    Gradient: v => `background: linear-gradient(${v*3.6}deg, #7C6CF2, #38BDF8)`,
    'Box shadow': v => `box-shadow: 0 ${v/4}px ${v/2}px #0008`,
    'Border radius': v => `border-radius: ${v/2}px`
  }).map(([n, f]) => [n, () => {
    tampil(`<p>${n}</p><input id="geser" type="range" value="40"><div id="kotakCss" style="width:120px;height:80px;margin:20px auto;background:#38BDF8"></div><div id="hasil"></div>`);
    const g = () => { const c = f(+$('geser').value) + ';'; $('kotakCss').style.cssText += c; $('hasil').textContent = c; };
    $('geser').oninput = g; g();
  }])))],
  ['Timestamp', () => form('Unix (detik) ke tanggal', ['detik'], s => new Date(N(s) * 1000).toLocaleString('id-ID'))]
];
function sandi() {
  tampil('<p>Panjang <input id="pj" type="number" value="14" min="6" max="64"></p><label><input type="checkbox" class="js" value="ABCDEFGHIJKLMNOPQRSTUVWXYZ" checked>A-Z</label> <label><input type="checkbox" class="js" value="abcdefghijklmnopqrstuvwxyz" checked>a-z</label> <label><input type="checkbox" class="js" value="0123456789" checked>0-9</label> <label><input type="checkbox" class="js" value="!@#$%^&*" checked>simbol</label><p><button id="buat">Buat</button></p><div id="hasil"></div>');
  $('buat').onclick = () => {
    let s = ''; document.querySelectorAll('.js:checked').forEach(c => s += c.value);
    const n = Math.min(64, Math.max(6, +$('pj').value || 14));
    $('hasil').textContent = s ? [...crypto.getRandomValues(new Uint32Array(n))].map(x => s[x % s.length]).join('') : 'Pilih jenis karakter';
  };
}
daftar.Acak.push(
  ['Angka rentang', () => olah('Tulis: min,max', { Acak: s => { const [a, b] = s.split(',').map(Number); if (!Number.isInteger(a) || !Number.isInteger(b) || a > b) throw 0; return acak(a, b); } })],
  ['Pilih acak', () => olah('Tulis pilihan, pisahkan koma atau baris', { Pilih: s => { if (!baris(s).length) throw 0; return pilihan(baris(s)); } })],
  ['Bagi tim', () => olah('Tulis nama-nama', Object.fromEntries([2,3,4].map(k => [`${k} tim`, s => { const a = baris(s).map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]); return Array.from({ length: k }, (_, t) => `Tim ${t+1}: ${a.filter((_, i) => i % k === t).map(x => x[1]).join(', ')}`).join('\n'); }])))],
  ['UUID', () => besar('UUID v4', '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16)))],
  ['Warna acak', () => { const h = '#' + acak(0, 16777215).toString(16).padStart(6, '0'); besar('Warna', `<span style="color:${h}">■</span> ${h}`); }],
  ['Ya atau tidak', () => besar('Jawaban', acak(0, 1) ? 'Ya' : 'Tidak')]
);
daftar.Waktu.push(
  ['Timer mundur', () => {
    tampil('<input id="dt" type="number" placeholder="detik"><button id="mulaiT">Mulai</button><div class="besar" id="sisa"></div>');
    $('mulaiT').onclick = () => {
      const n = +$('dt').value; if (!(n > 0)) return;
      const akhir = Date.now() + n * 1000; clearInterval(ulang);
      ulang = setInterval(() => { const s = Math.ceil((akhir - Date.now()) / 1000); $('sisa').textContent = s > 0 ? s : 'Selesai!'; if (s <= 0) { clearInterval(ulang); bunyi(880); } }, 200);
    };
  }],
  ['Selisih tanggal', () => form('Jarak dua tanggal', ['tanggal awal','tanggal akhir'], (a, b) => `${Math.round((new Date(b) - new Date(a)) / 864e5)} hari`)],
  ['Tambah hari', () => form('Tanggal + jumlah hari', ['tanggal awal','jumlah hari'], (t, n) => { const d = new Date(t + 'T00:00'); d.setDate(d.getDate() + N(n)); return d.toLocaleDateString('id-ID', { dateStyle: 'full' }); })],
  ['Cari hari', () => form('Hari apa?', ['tanggal'], t => new Date(t + 'T00:00').toLocaleDateString('id-ID', { weekday: 'long' }))],
  ['Selisih waktu', () => form('Jika akhir lebih kecil, dianggap besok', ['jam awal','jam akhir'], (a, b) => { const m = t => t.split(':')[0] * 60 + +t.split(':')[1], d = (m(b) - m(a) + 1440) % 1440; return `${Math.floor(d/60)} jam ${d%60} menit`; })],
  ['Jam dunia', () => hidup(() => tampil([['Jakarta (WIB)','Asia/Jakarta'],['Makassar (WITA)','Asia/Makassar'],['Jayapura (WIT)','Asia/Jayapura'],['Makkah','Asia/Riyadh'],['London','Europe/London'],['Tokyo','Asia/Tokyo'],['New York','America/New_York']].map(([n, z]) => `<p>${n}: <b>${new Date().toLocaleTimeString('en-GB', { timeZone: z })}</b></p>`).join('')))]
);
function kuis(soal) {
  const [q, opsi, benar, jelas] = soal();
  tampil(`<p>${q}</p>` + opsi.map((o, i) => `<button data-j="${i}">${o}</button> `).join('') + '<div id="hasil"></div><button id="lagi">Soal lain</button>');
  document.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { const ok = +b.dataset.j === benar; bunyi(ok ? 880 : 180); $('hasil').textContent = `${ok ? 'Benar.' : 'Belum tepat. Jawaban: ' + opsi[benar] + '.'} ${jelas}`; });
  $('lagi').onclick = () => kuis(soal);
}
const sains = [['Gas yang diserap tumbuhan saat fotosintesis?',['Oksigen','Karbon dioksida','Nitrogen'],1,'CO₂ dan air diubah menjadi glukosa.'],['Satuan gaya adalah?',['Joule','Watt','Newton'],2,'1 N = 1 kg·m/s².'],['Fe adalah simbol?',['Besi','Fluor','Fosfor'],0,'Dari bahasa Latin ferrum.'],['Kecepatan cahaya di ruang hampa kira-kira?',['300.000 km/s','3.000 km/s','340 m/s'],0,'340 m/s adalah kira-kira kecepatan bunyi di udara.']];
const trivia = [['Planet terdekat dari Matahari?',['Venus','Merkurius','Mars'],1,'Merkurius ada di urutan pertama.'],['Ibu kota Australia?',['Sydney','Melbourne','Canberra'],2,'Canberra, bukan Sydney.'],['Benua terluas?',['Asia','Afrika','Amerika Utara'],0,'Asia sekitar 30% luas daratan.'],['Tahun proklamasi Indonesia?',['1928','1945','1949'],1,'17 Agustus 1945.']];
const soalMat = () => { const a = acak(2, 12), b = acak(2, 12), h = a * b; return [`${a} × ${b} = ?`, [h - a, h, h + b], 1, `${a} kelompok berisi ${b} = ${h}.`]; };
const kartu = [['Rumus kecepatan','v = s / t'],['Luas lingkaran','πr²'],['Simbol natrium','Na'],['pH netral pada 25 °C','7']];
daftar.Belajar = [
  ['Kuis matematika', () => kuis(soalMat)],
  ['Kuis sains', () => kuis(() => pilihan(sains))],
  ['Trivia', () => kuis(() => pilihan(trivia))],
  ['Flashcard', () => { const [d, b] = pilihan(kartu); tampil(`<div class="besar">${d}</div><button id="balik">Balik kartu</button><div id="hasil"></div>`); $('balik').onclick = () => $('hasil').textContent = b; }],
  ['Tes ingatan', () => { const a = String(acak(100000, 999999)); tampil(`<p>Ingat angka ini</p><div class="besar" id="tes">${a}</div>`); setTimeout(() => { if (!$('tes') || $('tes').textContent !== a) return; tampil('<input id="jawab" inputmode="numeric" placeholder="angkanya?"><button id="cek">Cek</button><div id="hasil"></div>'); $('cek').onclick = () => $('hasil').textContent = $('jawab').value === a ? 'Benar!' : 'Jawabannya ' + a; }, 3000); }],
  ['Tes reaksi', () => { tampil('<p>Tekan saat tombol berubah jadi SEKARANG</p><button id="rx">Tunggu...</button><div id="hasil"></div>'); let mulai = 0; const t = setTimeout(() => { if ($('rx')) { $('rx').textContent = 'SEKARANG'; mulai = Date.now(); } }, acak(1500, 4000)); $('rx').onclick = () => { clearTimeout(t); $('hasil').textContent = mulai ? `${Date.now() - mulai} ms` : 'Terlalu cepat, coba lagi'; }; }],
  ['Fakta acak', () => besar('Tahukah kamu?', pilihan(['Gurita punya tiga jantung.','Cahaya Matahari butuh sekitar 8 menit ke Bumi.','Air mengembang saat membeku.','Satu hari di Venus lebih lama daripada satu tahunnya.','Raksa adalah logam yang cair pada suhu ruang.']))]
];

/* ===== 7. MEMBUAT TOMBOL DARI DAFTAR ===== */
const warna = ['#ff8787', '#ffc145', '#3ddc97', '#4cc9f0', '#b9a1ff'];
const tangga = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319];
let n = 0;
for (const [grup, isi] of ['Matematika','Sains','Kimia','Konversi','Alat','Lainnya','Waktu','Acak','Seru','Produktivitas','Developer','Belajar'].map(k => [k, daftar[k]])) {
  const s = document.createElement('section');
  s.innerHTML = `<h2>${grup}</h2><div class="kisi"></div>`;
  for (const [nama, jalan] of isi) {
    const b = document.createElement('button');
    const nada = tangga[n % tangga.length];
    b.textContent = nama;
    b.style.setProperty('--w', warna[n++ % warna.length]);
    b.onclick = () => {
      clearInterval(ulang);
      $('layar').oninput = null;
      bunyi(nada);
      jalan();
    };
    s.lastChild.append(b);
  }
  $('perintah').append(s);
}

/* ===== 8. GELOMBANG, TEKAN, DAN MUNCUL SAAT DIGULIR ===== */
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const r = b.getBoundingClientRect(), u = Math.max(r.width, r.height);
  const g = document.createElement('span');
  g.className = 'gelombang';
  g.style.cssText = `width:${u}px;height:${u}px;left:${e.clientX - r.left - u / 2}px;top:${e.clientY - r.top - u / 2}px`;
  b.append(g);
  setTimeout(() => g.remove(), 600);
  b.classList.remove('tekan');
  void b.offsetWidth;                        // agar animasi bisa diulang
  b.classList.add('tekan');
});
$('suara').onclick = () => {
  bunyiAktif = !bunyiAktif;
  $('suara').textContent = 'Suara: ' + (bunyiAktif ? 'nyala' : 'mati');
  bunyi(523);
};
const pengamat = new IntersectionObserver(daftarE => daftarE.forEach(e => e.isIntersecting && e.target.classList.add('muncul')));
document.querySelectorAll('section').forEach(s => pengamat.observe(s));

/* ===== HALAMAN, PENGATURAN, ANIMASI ===== */
const awal = { suara: true, volume: 1, animasi: true, terang: false };
let atur = { ...awal };
try { atur = { ...awal, ...JSON.parse(localStorage.getItem('pp-atur')) }; } catch {}
const bolehGerak = () => atur.animasi && !matchMedia('(prefers-reduced-motion: reduce)').matches;
function terapkan() {
  bunyiAktif = atur.suara;
  $('suara').textContent = 'Suara: ' + (atur.suara ? 'nyala' : 'mati');
  $('anim').textContent = 'Animasi: ' + (atur.animasi ? 'nyala' : 'mati');
  $('vol').value = atur.volume;
  document.body.classList.toggle('terang', atur.terang);
  try { localStorage.setItem('pp-atur', JSON.stringify(atur)); } catch {}
}
$('suara').onclick = () => { atur.suara = !atur.suara; terapkan(); bunyi(523); };
$('anim').onclick = () => { atur.animasi = !atur.animasi; terapkan(); };
$('tema').onclick = () => { atur.terang = !atur.terang; terapkan(); };
$('vol').onchange = () => { atur.volume = +$('vol').value; terapkan(); bunyi(523); };
$('reset').onclick = () => { if (confirm('Reset semua pengaturan?')) { atur = { ...awal }; terapkan(); } };

const peta = { home: ['home'], papan: ['perintah', 'kimia'], atur: ['atur'], tentang: ['tentang'] };
function bukaHalaman() {
  const h = peta[location.hash.slice(1)] ? location.hash.slice(1) : 'home';
  for (const [k, ids] of Object.entries(peta)) ids.forEach(id => $(id).hidden = k !== h);
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('aktif', a.hash === '#' + h));
  clearInterval(ulang); $('layar').hidden = true; scrollTo(0, 0);
}
const kartuMuncul = () => bolehGerak() && document.querySelectorAll('#perintah .kisi button').forEach((b, i) =>
  b.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: i * 30, fill: 'backwards' }));
function transisi(selesai) {
  if (!bolehGerak()) return selesai();
  const l = document.createElement('div');
  l.id = 'transisi';
  l.innerHTML = '<u></u><u style="animation-delay:-.7s;animation-direction:reverse"></u>⚛';
  const S = ['π','Σ','√','∞','×','÷','+','−','=','H₂O','CO₂','NaCl','H','O','C','N'];
  document.body.append(l);
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('b'), sudut = Math.random() * 7, z = .3 + Math.random();
    p.textContent = S[i % S.length];
    p.style.fontSize = z * 1.6 + 'rem';
    l.append(p);
    p.animate([{ transform: `translate(${Math.cos(sudut) * 70}vw, ${Math.sin(sudut) * 70}vh)`, opacity: 0 }, { opacity: z / 1.3 }, { transform: 'translate(0,0) scale(.3)', opacity: 0 }],
      { duration: 1200 + Math.random() * 900, delay: Math.random() * 400, fill: 'both' });
  }
  setTimeout(() => { l.remove(); selesai(); }, 2500);
}
const keKartu = () => { location.hash = 'papan'; setTimeout(kartuMuncul, 50); };
$('mulai').onclick = () => transisi(keKartu);
$('intro').onclick = () => transisi(() => {});

const unsurTerbang = () => bolehGerak() && document.querySelectorAll('#tabel button').forEach(b => {
  const acakPx = () => Math.random() * 300 - 150;
  b.animate([{ opacity: 0, transform: `translate(${acakPx()}px, ${acakPx()}px) scale(.75)`, filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'none' }],
    { duration: 1500 + Math.random() * 1000, delay: Math.random() * 1500, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
});
$('ulangAnim').onclick = unsurTerbang;
$('lewati').onclick = () => $('tabel').getAnimations({ subtree: true }).forEach(a => a.finish());
new IntersectionObserver(e => e[0].isIntersecting && unsurTerbang()).observe($('tabel'));

const jamHome = () => { const n = new Date(); $('jam').innerHTML = `${n.toLocaleTimeString('en-GB')}<br>${n.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`; };
jamHome(); setInterval(jamHome, 1000);
terapkan();
if (!bolehGerak()) $('buka').remove();
addEventListener('hashchange', bukaHalaman);
history.replaceState(null, '', location.pathname);
bukaHalaman();

/* ===== TAHAP 4: cari, favorit, riwayat, pengaturan tambahan ===== */
let favorit = muat('pp-fav', []), terakhir = muat('pp-baru', []), modeFav = false;
const tombol = [];
document.querySelectorAll('#perintah section').forEach(sec => sec.querySelectorAll('.kisi button').forEach(b => tombol.push({ b, sec, n: b.textContent, g: sec.querySelector('h2').textContent })));
const alatCari = document.createElement('div');
alatCari.className = 'kotak';
alatCari.innerHTML = `<input id="cari" type="search" placeholder="Cari tool..."><select id="kat" aria-label="kategori"><option value="">Semua (${tombol.length})</option><option value="fav">★ Favorit</option><option value="baru">Terakhir dipakai</option>${Object.entries(daftar).map(([g, a]) => `<option value="${g}">${g} (${a.length})</option>`).join('')}</select><button id="aturFav">☆ Atur favorit</button><button id="hapusRiwayat">Hapus riwayat</button><button id="keTabel">Tabel periodik ↓</button><p id="kosongCari" hidden>Tool tidak ditemukan.</p>`;
$('perintah').prepend(alatCari);
function saring() {
  const q = $('cari').value.toLowerCase(), k = $('kat').value;
  let ada = 0;
  tombol.forEach(t => {
    const cocok = `${t.n} ${t.g}`.toLowerCase().includes(q) && (!k || (k === 'fav' ? favorit.includes(t.n) : k === 'baru' ? terakhir.includes(t.n) : t.g === k));
    t.b.hidden = !cocok; ada += cocok;
    t.b.textContent = (favorit.includes(t.n) ? '★ ' : '') + t.n;
  });
  document.querySelectorAll('#perintah section').forEach(s => s.hidden = !tombol.some(t => t.sec === s && !t.b.hidden));
  $('kosongCari').hidden = ada > 0;
}
tombol.forEach(t => {
  const buka = t.b.onclick;
  t.b.onclick = () => {
    if (modeFav) { favorit = favorit.includes(t.n) ? favorit.filter(x => x !== t.n) : [...favorit, t.n]; simpan('pp-fav', favorit); return saring(); }
    terakhir = [t.n, ...terakhir.filter(x => x !== t.n)].slice(0, 6); simpan('pp-baru', terakhir); buka();
  };
});
$('cari').oninput = $('kat').onchange = saring;
$('aturFav').onclick = () => { modeFav = !modeFav; $('aturFav').textContent = modeFav ? 'Selesai (ketuk tool untuk ★)' : '☆ Atur favorit'; };
$('hapusRiwayat').onclick = () => { terakhir = []; simpan('pp-baru', terakhir); saring(); };
$('keTabel').onclick = () => $('kimia').scrollIntoView();
saring();

const ekstra = document.createElement('div');
ekstra.className = 'kotak';
ekstra.innerHTML = '<label>Warna aksen <input id="aksen" type="color"></label><label>Glow <input id="glow" type="range" max="40"></label><label>Ukuran <input id="ukuran" type="range" min="85" max="120"></label><button id="hapusData">Hapus semua data lokal</button>';
$('atur').append(ekstra);
function gaya() {
  document.body.style.setProperty('--aksen', atur.aksen || '#7C6CF2');
  document.body.style.setProperty('--glow', (atur.glow ?? 24) + 'px');
  document.documentElement.style.fontSize = (atur.ukuran || 100) + '%';
  $('aksen').value = atur.aksen || '#7c6cf2'; $('glow').value = atur.glow ?? 24; $('ukuran').value = atur.ukuran || 100;
}
['aksen','glow','ukuran'].forEach(id => $(id).onchange = () => { atur[id] = $(id).value; terapkan(); gaya(); });
$('reset').addEventListener('click', gaya);
$('hapusData').onclick = () => { if (confirm('Hapus catatan, to-do, favorit, riwayat, dan pengaturan?')) { try { ['catatan','pp-todo','pp-fav','pp-baru','pp-atur'].forEach(k => localStorage.removeItem(k)); } catch {} location.reload(); } };
gaya();

/* ===== V3: tampilan baru (fungsi lama tetap dipakai) ===== */
// "ikon deskripsi" sesuai urutan tool di tiap kategori
const info = {
  Matematika: 'ƒ Hitung rumus ilmiah|x² Akar ax²+bx+c|⊞ Cari x dan y|▦ Determinan & invers|∂ Turunan di satu titik|∫ Integral tentu|σ Rata-rata & median|÷ Faktor dua bilangan|∏ Uraikan bilangan|C Kombinasi & permutasi|◺ Sisi miring|◯ Keliling, luas, volume|01 Biner sampai heksa|½ Operasi pecahan|√ Akar pangkat n|xⁿ Perpangkatan|P Prima atau bukan|! Hitung n!|= Selesaikan ax+b=c|▭ Luas & keliling|⬢ Volume & permukaan|Ⅻ Angka Romawi',
  Sains: '➟ Jarak per waktu|↔ Kecepatan × waktu|⏱ Lama perjalanan|F Massa × percepatan|W Gaya × jarak|P Usaha per waktu|⚡ Energi gerak|⤒ Energi ketinggian|ρ Massa per volume|⇩ Gaya per luas|🔌 Tegangan × arus|∿ Panjang gelombang|🔍 Jarak bayangan|Ω Tegangan, arus, hambatan',
  Kimia: '📖 Kenali senyawa|⚛ Data tiap unsur|⚖ Hitung Mr|n Mol dan partikel|🧪 Konsentrasi larutan|⇌ Setarakan atom',
  Konversi: '📏 Meter, mil, inci|⚖ Kg, pon, ons|▧ Hektar, m², acre|🧴 Liter dan galon|➟ km/jam, knot|💾 Byte sampai TiB|⚡ Joule, kalori, kWh|∠ Derajat, radian|⇩ Bar, atm, psi|🌡 Celsius, Kelvin',
  Alat: '🧮 Tambah, kurang, kali, bagi|📝 Simpan tulisan',
  Lainnya: '% Harga setelah diskon|💳 Angsuran per bulan|🎂 Hitung usia|🔤 Kata & karakter',
  Waktu: '🕒 Waktu sekarang|📅 Tanggal hari ini|⏱ Ukur durasi|🎆 Sisa hari|⏲ Hitung mundur|↔ Jarak dua tanggal|➕ Tanggal + hari|📆 Hari apa?|⌛ Jarak dua jam|🌍 Waktu berbagai kota',
  Acak: '🎲 Dadu enam sisi|🪙 Angka atau gambar|# 1 sampai 100|🔑 Sandi kuat|↕ Pilih batas sendiri|🎯 Bantu memutuskan|👥 Bagi kelompok|🆔 ID unik|🎨 Kode warna|❓ Jawaban cepat',
  Seru: '💪 Kalimat penyemangat|🎉 Hujan confetti',
  Produktivitas: '✓ Daftar tugas|🔢 Statistik teks|Aa Ubah huruf & spasi|📈 Persentase target',
  Developer: '{} Rapikan & validasi|64 Encode & decode|🔗 Encode alamat web|&; Karakter HTML|🖥 Lihat hasil HTML|M↓ Lihat Markdown|🎨 HEX dan RGB|🌈 Inspirasi warna|✨ Gradasi & bayangan|⌚ Unix ke tanggal',
  Belajar: '➗ Latihan perkalian|🔬 Uji sains|🌏 Pengetahuan umum|🃏 Hafalan cepat|🧠 Ingat enam angka|⚡ Ukur refleks|💡 Hal menarik'
};
const warnaKat = { Matematika:'#9D8CFF', Sains:'#38BDF8', Kimia:'#34D399', Konversi:'#FBBF24', Alat:'#F472B6', Waktu:'#60A5FA', Acak:'#FB923C', Produktivitas:'#2DD4BF', Developer:'#A3E635', Belajar:'#F87171' };
function toast(pesan) {
  $('toast')?.remove();
  const t = document.createElement('div'); t.id = 'toast'; t.textContent = pesan; t.setAttribute('role', 'status');
  document.body.append(t); setTimeout(() => t.remove(), 1600);
}

/* Home */
const gambarAtom = '<div class="atom" aria-hidden="true"><span style="--r:0deg;--d:0s"></span><span style="--r:60deg;--d:-1.3s"></span><span style="--r:120deg;--d:-2.6s"></span></div>';
$('home').insertAdjacentHTML('afterbegin', gambarAtom + Array.from({ length: 22 }, () => `<span class="debu" style="left:${acak(0,98)}%;top:${acak(0,98)}%;animation-delay:-${acak(0,9)}s"></span>`).join(''));

/* Kartu tool */
const sek = n => [...document.querySelectorAll('#perintah section')].find(s => s.querySelector('h2').textContent.startsWith(n));
tombol.forEach(t => {
  const [ikon, ...d] = info[t.g].split('|')[daftar[t.g].findIndex(x => x[0] === t.n)].split(' ');
  t.ikon = ikon; t.desk = d.join(' ');
  const g = t.g === 'Lainnya' ? 'Alat' : t.g === 'Seru' ? 'Belajar' : t.g;   // gabung kategori kembar
  if (g !== t.g) { t.g = g; t.sec = sek(g); t.sec.querySelector('.kisi').append(t.b); }
  t.b.className = 'kartu'; t.b.style.setProperty('--w', warnaKat[g]);
  t.b.innerHTML = `<i>${t.ikon}</i><b>${t.n}</b><small>${t.desk}</small><span class="bintang">☆</span>`;
  const buka = t.b.onclick;
  t.b.onclick = e => {
    if (e?.target.classList.contains('bintang')) {
      favorit = favorit.includes(t.n) ? favorit.filter(x => x !== t.n) : [...favorit, t.n];
      simpan('pp-fav', favorit); saring(); return toast(favorit.includes(t.n) ? 'Ditambahkan ke favorit' : 'Dihapus dari favorit');
    }
    aktif = t; buka(); saring(); kepala();
    if (t.n === 'Ensiklopedia') document.querySelectorAll('[data-o]').forEach(b => { const x = ensiklopedia[b.dataset.o]; if (x) b.innerHTML = `<b>${b.dataset.o}</b><small>${x[0]}</small>`; });
  };
});
['Lainnya','Seru'].forEach(n => sek(n)?.remove());

/* Judul, chip kategori, favorit & terakhir */
$('perintah').insertAdjacentHTML('afterbegin', `<h2>Tools Library</h2><p>${tombol.length} alat untuk menghitung, belajar, dan berkarya.</p>`);
const chip = document.createElement('div'); chip.className = 'chip';
chip.innerHTML = [['','Semua'],['fav','★ Favorit'],['baru','Terakhir'], ...Object.keys(warnaKat).map(k => [k, k])].map(([v, n]) => `<button data-chip="${v}" class="${v ? '' : 'aktif'}">${n}</button>`).join('');
const strip = document.createElement('div'); strip.id = 'strip';
$('cari').after(chip, strip);
chip.onclick = e => { const b = e.target.closest('button'); if (!b) return; chip.querySelectorAll('button').forEach(x => x.classList.toggle('aktif', x === b)); $('kat').value = b.dataset.chip; saring(); };
saring = function () {
  const q = $('cari').value.toLowerCase(), k = $('kat').value;
  let ada = 0;
  tombol.forEach(t => {
    const cocok = `${t.n} ${t.g} ${t.desk}`.toLowerCase().includes(q) && (!k || (k === 'fav' ? favorit.includes(t.n) : k === 'baru' ? terakhir.includes(t.n) : t.g === k));
    t.b.hidden = !cocok; ada += cocok;
    t.b.querySelector('.bintang').textContent = favorit.includes(t.n) ? '★' : '☆';
  });
  document.querySelectorAll('#perintah section').forEach(s => s.hidden = !tombol.some(t => t.sec === s && !t.b.hidden));
  $('kosongCari').hidden = ada > 0;
  strip.innerHTML = '';
  [...new Set([...favorit, ...terakhir])].slice(0, 8).forEach(n => {
    const t = tombol.find(x => x.n === n); if (!t) return;
    const b = document.createElement('button'); b.textContent = `${favorit.includes(n) ? '★' : '↺'} ${n}`; b.onclick = () => t.b.click(); strip.append(b);
  });
};
$('cari').oninput = saring; saring();

/* Kepala halaman tool */
let aktif = null;
document.body.insertAdjacentHTML('beforeend', '<div id="kepala" hidden><button id="kembali">← Kembali</button><div><b id="judulTool"></b><small id="deskTool"></small></div><button id="salin">Salin</button></div>');
function kepala() {
  $('kepala').hidden = $('layar').hidden;
  $('judulTool').textContent = aktif ? `${aktif.ikon} ${aktif.n}` : 'Kimia';
  $('deskTool').textContent = aktif ? aktif.desk : 'Laboratorium digital';
}
new MutationObserver(() => $('kepala').hidden = $('layar').hidden).observe($('layar'), { attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('click', e => { if (e.target.closest('#tabel button, #campur')) { aktif = null; setTimeout(kepala); } }, true);
$('kembali').onclick = () => { clearInterval(ulang); $('layar').hidden = true; };
$('salin').onclick = async () => {
  const teks = $('keluar')?.value || $('hasil')?.textContent || $('layar').querySelector('.besar')?.textContent;
  if (!teks) return toast('Belum ada hasil');
  try { await navigator.clipboard.writeText(teks); toast('Hasil disalin'); } catch { toast('Gagal menyalin'); }
};
$('layar').addEventListener('focusin', e => setTimeout(() => e.target.scrollIntoView({ block: 'center' }), 300));

/* Tabel periodik */
const golongan = (z, b, k) => [3,11,19,37,55,87].includes(z) ? ['Logam alkali','#F87171'] : [4,12,20,38,56,88].includes(z) ? ['Alkali tanah','#FB923C'] : b === 9 ? ['Lantanida','#F472B6'] : b === 10 ? ['Aktinida','#E879F9'] : k === 18 ? ['Gas mulia','#A78BFA'] : [9,17,35,53,85,117].includes(z) ? ['Halogen','#22D3EE'] : [1,6,7,8,15,16,34].includes(z) ? ['Nonlogam','#4ADE80'] : [5,14,32,33,51,52].includes(z) ? ['Metaloid','#A3E635'] : k >= 3 && k <= 12 ? ['Logam transisi','#FBBF24'] : ['Logam pascatransisi','#93C5FD'];
const sel = [...document.querySelectorAll('#tabel button')];
sel.forEach((b, i) => {
  const [r, k] = posisi(i + 1), [kat, w] = golongan(i + 1, r, k), pilihUnsur = b.onclick;
  b.style.setProperty('--w', w);
  b.insertAdjacentHTML('beforeend', `<em>${nama[i]}</em>`);
  b.onclick = () => {
    pilihUnsur(); sel.forEach(x => x.classList.toggle('sorot', x === b));
    $('layar').insertAdjacentHTML('beforeend', `<p>Kategori: ${kat}<br>Periode: ${r > 8 ? r - 3 : r}<br>Golongan: ${r > 8 ? 'deret f' : k}<br>Nomor atom: ${i + 1}<br>Massa atom relatif: ${massa[i]}</p><p>1 atom ${simbol[i]} masuk ke tabung simulasi.</p>`);
  };
});
$('tabel').parentElement.insertAdjacentHTML('beforebegin', '<input id="cariUnsur" type="search" placeholder="Cari nama, simbol, atau nomor atom">');
$('cariUnsur').oninput = () => {
  const q = $('cariUnsur').value.trim().toLowerCase();
  let pertama;
  sel.forEach((b, i) => {
    const cocok = !q || (/^\d+$/.test(q) ? String(i+1) === q : nama[i].toLowerCase().includes(q) || simbol[i].toLowerCase() === q);
    b.classList.toggle('redup', !cocok); if (q && cocok) pertama ||= b;
  });
  pertama?.scrollIntoView({ block: 'nearest', inline: 'center' });
};

/* Control Center & About */
const kelompok = { Appearance: ['tema','aksen','glow','ukuran'], Animation: ['anim','intro'], Sound: ['suara','vol'], General: ['reset','hapusData'] };
const lama = [...$('atur').querySelectorAll('.kotak')];
for (const [judul, ids] of Object.entries(kelompok)) {
  const k = document.createElement('div'); k.className = 'kotak'; k.innerHTML = `<h3>${judul}</h3>`;
  ids.forEach(id => k.append($(id).closest('label') || $(id))); $('atur').append(k);
}
lama.forEach(k => k.remove());
['aksen','glow','ukuran'].forEach(id => $(id).oninput = $(id).onchange);
$('atur').addEventListener('change', () => toast('Pengaturan disimpan'));
$('tentang').querySelector('h2').insertAdjacentHTML('afterend', gambarAtom);
const sinkron = () => document.body.classList.toggle('tanpa-gerak', !atur.animasi);
$('atur').addEventListener('click', () => setTimeout(sinkron));
sinkron();
addEventListener('hashchange', () => {
  const h = peta[location.hash.slice(1)];
  if (h && bolehGerak()) h.forEach(id => $(id).animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 350));
});

/* ===== V4: Home dashboard, pintasan, dan penyempurnaan ===== */
const teksHome = $('home').querySelectorAll('p');
teksHome[0].textContent = 'Satu tempat untuk berbagai alat digital, sains, matematika, dan produktivitas.';
teksHome[1].textContent = `${tombol.length} tools tersedia`;
$('mulai').parentElement.insertAdjacentHTML('afterend', '<div id="beranda"><input id="cariHome" type="search" placeholder="Cari tool, misalnya konversi (Ctrl+K)" aria-label="Cari tool"><div class="ringkas" id="saran"></div><h3>Kategori</h3><div class="pil" id="pilKat"></div><h3>★ Favorit</h3><div class="ringkas" id="favHome"></div><h3>Terakhir dipakai</h3><div class="ringkas" id="baruHome"></div></div>');
function daftarCepat(wadah, nama, kosong) {
  wadah.innerHTML = '';
  nama.map(n => tombol.find(t => t.n === n)).filter(Boolean).forEach(t => {
    const b = document.createElement('button'); b.textContent = `${t.ikon} ${t.n}`; b.onclick = () => t.b.click(); wadah.append(b);
  });
  if (!wadah.children.length && kosong) wadah.innerHTML = `<p class="redup-teks">${kosong}</p>`;
}
function beranda() {
  daftarCepat($('favHome'), favorit, 'Belum ada favorit. Ketuk ☆ pada kartu tool.');
  daftarCepat($('baruHome'), terakhir, 'Belum ada riwayat. Coba Kalkulator atau Stopwatch lewat pencarian.');
}
$('cariHome').oninput = () => {
  const q = $('cariHome').value.trim().toLowerCase();
  const hasil = q ? tombol.filter(t => `${t.n} ${t.g} ${t.desk}`.toLowerCase().includes(q)).slice(0, 6).map(t => t.n) : [];
  daftarCepat($('saran'), hasil, q && 'Tool tidak ditemukan.');
};
Object.entries(warnaKat).forEach(([k, w]) => {
  const b = document.createElement('button'); b.textContent = k; b.style.setProperty('--w', w);
  b.onclick = () => { location.hash = 'papan'; setTimeout(() => document.querySelector(`[data-chip="${k}"]`).click(), 50); };
  $('pilKat').append(b);
});
tombol.forEach(t => t.b.insertAdjacentHTML('beforeend', `<u>${t.g}</u>`));
const saringLama = saring;
saring = () => { saringLama(); beranda(); };
$('cari').oninput = saring;
$('kosongCari').textContent = 'Tidak ada tool di sini. Coba kata lain, atau pilih Semua.';
const hapusLama = $('hapusRiwayat').onclick;
$('hapusRiwayat').onclick = () => { if (confirm('Hapus riwayat penggunaan?')) { hapusLama(); toast('Riwayat dihapus'); } };
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('layar').hidden = true; location.hash = 'papan'; setTimeout(() => $('cari').focus(), 60); }
  if (e.key === 'Escape' && !$('layar').hidden) $('kembali').click();
});
const tandai = () => [['anim', atur.animasi], ['suara', atur.suara], ['tema', !atur.terang]].forEach(([id, on]) => { $(id).classList.add('sakelar'); $(id).setAttribute('aria-pressed', on); });
$('atur').addEventListener('click', () => setTimeout(tandai));
$('tema').textContent = 'Mode gelap';
tandai(); beranda();
$('tentang').querySelector('.kotak').innerHTML = `<b>PAPAN PERINTAH</b><p>Pusat alat digital untuk menghitung, belajar sains, dan produktivitas.</p><p>Tujuan: menyatukan tools yang berguna dalam satu tempat.</p><p>Kategori: ${Object.keys(warnaKat).join(', ')}.</p><p>Teknologi: HTML, CSS, JavaScript, GitHub Pages.</p><p>Versi 4.0<br>Creator: Fairus (Ahmad Fairus Syammari)</p>`;
