import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

// Premium, modern, futuristic, ultra-clean GenZbook Logo Design
const fullLogoSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 360" width="1280" height="360" fill="none">
  <defs>
    <!-- Background Icon Glow & Gradients -->
    <linearGradient id="iconBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0066FF" />
      <stop offset="50%" stop-color="#4F46E5" />
      <stop offset="100%" stop-color="#7C3AED" />
    </linearGradient>

    <!-- Z Neon Gradient -->
    <linearGradient id="zNeonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF0080" />
      <stop offset="50%" stop-color="#7928CA" />
      <stop offset="100%" stop-color="#0070F3" />
    </linearGradient>

    <!-- Glowing Accent Gradient -->
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#00F0FF" />
      <stop offset="100%" stop-color="#7000FF" />
    </linearGradient>

    <!-- Soft Inner Shadow / Sheen -->
    <linearGradient id="sheen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.1" />
    </linearGradient>

    <filter id="dropGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#4F46E5" flood-opacity="0.35" />
    </filter>
  </defs>

  <!-- Left Emblem / Icon Group -->
  <g transform="translate(180, 180)" filter="url(#dropGlow)">
    <!-- Squircle Background -->
    <rect x="-140" y="-140" width="280" height="280" rx="72" fill="url(#iconBgGrad)" />
    
    <!-- Outer Glass Ring highlight -->
    <rect x="-136" y="-136" width="272" height="272" rx="68" stroke="url(#sheen)" stroke-width="4" fill="none" opacity="0.6" />

    <!-- Stylized Futuristic 'G' & 'Z' Dynamic Monogram -->
    <!-- Curved 'G' body -->
    <path d="M 25 -75 
             C -45 -75 -85 -35 -85 10 
             C -85 58 -45 92 18 92 
             C 65 92 88 62 88 18 
             L 10 18 
             L 10 -8 
             L 116 -8 
             C 116 58 75 120 12 120 
             C -68 120 -115 65 -115 5 
             C -115 -60 -55 -105 32 -105 
             C 68 -105 95 -90 112 -72 
             L 82 -42 
             C 68 -58 52 -75 25 -75 Z" 
          fill="#FFFFFF" />

    <!-- Lightning / Dynamic 'Z' Spark Accent in the middle -->
    <path d="M 32 -42 
             L 76 -42 
             L 36 6 
             L 74 6 
             L 64 35 
             L 15 35 
             L 55 -12 
             L 20 -12 Z" 
          fill="url(#zNeonGrad)" />

    <!-- Orbit Sparkle Dot -->
    <circle cx="92" cy="-92" r="14" fill="#00F0FF" />
    <circle cx="92" cy="-92" r="6" fill="#FFFFFF" />
  </g>

  <!-- Typography Brand Section -->
  <g id="brand-typography">
    <!-- "Gen" -->
    <text x="365" y="240" 
          font-family="system-ui, -apple-system, 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Roboto, sans-serif" 
          font-weight="900" 
          font-size="172" 
          fill="#0F172A" 
          letter-spacing="-4">Gen</text>

    <!-- "Z" Styled & Gradient -->
    <text x="675" y="240" 
          font-family="system-ui, -apple-system, 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Roboto, sans-serif" 
          font-weight="900" 
          font-size="182" 
          fill="url(#zNeonGrad)" 
          letter-spacing="-2">Z</text>

    <!-- "book" -->
    <text x="795" y="240" 
          font-family="system-ui, -apple-system, 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Roboto, sans-serif" 
          font-weight="900" 
          font-size="172" 
          fill="#0066FF" 
          letter-spacing="-4">book</text>

    <!-- Subtle Premium Dot / Badge -->
    <circle cx="1195" cy="145" r="16" fill="url(#zNeonGrad)" />
    <circle cx="1195" cy="145" r="7" fill="#FFFFFF" />
  </g>
</svg>
`;

// Dark/Inverted Header Version (White text for 'Gen')
const darkLogoSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 360" width="1280" height="360" fill="none">
  <defs>
    <linearGradient id="iconBgGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0066FF" />
      <stop offset="50%" stop-color="#4F46E5" />
      <stop offset="100%" stop-color="#7C3AED" />
    </linearGradient>
    <linearGradient id="zNeonGradDark" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF0080" />
      <stop offset="50%" stop-color="#A855F7" />
      <stop offset="100%" stop-color="#00D2FF" />
    </linearGradient>
    <linearGradient id="sheenDark" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.1" />
    </linearGradient>
  </defs>

  <g transform="translate(180, 180)">
    <rect x="-140" y="-140" width="280" height="280" rx="72" fill="url(#iconBgGradDark)" />
    <rect x="-136" y="-136" width="272" height="272" rx="68" stroke="url(#sheenDark)" stroke-width="4" fill="none" opacity="0.6" />
    <path d="M 25 -75 C -45 -75 -85 -35 -85 10 C -85 58 -45 92 18 92 C 65 92 88 62 88 18 L 10 18 L 10 -8 L 116 -8 C 116 58 75 120 12 120 C -68 120 -115 65 -115 5 C -115 -60 -55 -105 32 -105 C 68 -105 95 -90 112 -72 L 82 -42 C 68 -58 52 -75 25 -75 Z" fill="#FFFFFF" />
    <path d="M 32 -42 L 76 -42 L 36 6 L 74 6 L 64 35 L 15 35 L 55 -12 L 20 -12 Z" fill="url(#zNeonGradDark)" />
    <circle cx="92" cy="-92" r="14" fill="#00F0FF" />
    <circle cx="92" cy="-92" r="6" fill="#FFFFFF" />
  </g>

  <g id="brand-typography">
    <text x="365" y="240" font-family="system-ui, -apple-system, 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="172" fill="#FFFFFF" letter-spacing="-4">Gen</text>
    <text x="675" y="240" font-family="system-ui, -apple-system, 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="182" fill="url(#zNeonGradDark)" letter-spacing="-2">Z</text>
    <text x="795" y="240" font-family="system-ui, -apple-system, 'Plus Jakarta Sans', 'Inter', 'Segoe UI', Roboto, sans-serif" font-weight="900" font-size="172" fill="#38BDF8" letter-spacing="-4">book</text>
    <circle cx="1195" cy="145" r="16" fill="url(#zNeonGradDark)" />
    <circle cx="1195" cy="145" r="7" fill="#FFFFFF" />
  </g>
</svg>
`;

// App Icon Favicon / Square Icon
const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" width="360" height="360" fill="none">
  <defs>
    <linearGradient id="favBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0066FF" />
      <stop offset="50%" stop-color="#4F46E5" />
      <stop offset="100%" stop-color="#7C3AED" />
    </linearGradient>
    <linearGradient id="favZGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF0080" />
      <stop offset="50%" stop-color="#7928CA" />
      <stop offset="100%" stop-color="#0070F3" />
    </linearGradient>
    <linearGradient id="favSheen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.15" />
    </linearGradient>
  </defs>

  <!-- Rounded Squircle -->
  <rect x="18" y="18" width="324" height="324" rx="88" fill="url(#favBgGrad)" />
  <rect x="22" y="22" width="316" height="316" rx="84" stroke="url(#favSheen)" stroke-width="6" fill="none" opacity="0.6" />

  <g transform="translate(180, 180) scale(1.05)">
    <!-- Stylized 'G' -->
    <path d="M 25 -75 
             C -45 -75 -85 -35 -85 10 
             C -85 58 -45 92 18 92 
             C 65 92 88 62 88 18 
             L 10 18 
             L 10 -8 
             L 116 -8 
             C 116 58 75 120 12 120 
             C -68 120 -115 65 -115 5 
             C -115 -60 -55 -105 32 -105 
             C 68 -105 95 -90 112 -72 
             L 82 -42 
             C 68 -58 52 -75 25 -75 Z" 
          fill="#FFFFFF" />

    <!-- 'Z' Lightning Monogram -->
    <path d="M 32 -42 
             L 76 -42 
             L 36 6 
             L 74 6 
             L 64 35 
             L 15 35 
             L 55 -12 
             L 20 -12 Z" 
          fill="url(#favZGrad)" />

    <circle cx="92" cy="-92" r="15" fill="#00F0FF" />
    <circle cx="92" cy="-92" r="6.5" fill="#FFFFFF" />
  </g>
</svg>
`;

async function generateAll() {
  const publicDir = path.resolve('public');
  const assetsDir = path.resolve('src/assets');
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

  // WebP generation
  const webpBuffer = await sharp(Buffer.from(fullLogoSvg), { density: 300 })
    .webp({ quality: 100, lossless: true })
    .toBuffer();

  const webpDarkBuffer = await sharp(Buffer.from(darkLogoSvg), { density: 300 })
    .webp({ quality: 100, lossless: true })
    .toBuffer();

  const pngBuffer = await sharp(Buffer.from(fullLogoSvg), { density: 300 })
    .png({ quality: 100 })
    .toBuffer();

  const iconWebp = await sharp(Buffer.from(iconSvg), { density: 300 })
    .webp({ quality: 100, lossless: true })
    .toBuffer();

  const iconPng = await sharp(Buffer.from(iconSvg), { density: 300 })
    .png({ quality: 100 })
    .toBuffer();

  // Save in /public
  fs.writeFileSync(path.join(publicDir, 'logo.webp'), webpBuffer);
  fs.writeFileSync(path.join(publicDir, 'logo-dark.webp'), webpDarkBuffer);
  fs.writeFileSync(path.join(publicDir, 'GenZbook logo.webp'), webpBuffer);
  fs.writeFileSync(path.join(publicDir, 'logo.png'), pngBuffer);
  fs.writeFileSync(path.join(publicDir, 'logo.svg'), Buffer.from(fullLogoSvg));
  fs.writeFileSync(path.join(publicDir, 'icon.webp'), iconWebp);
  fs.writeFileSync(path.join(publicDir, 'favicon.png'), iconPng);
  fs.writeFileSync(path.join(publicDir, 'icon.svg'), Buffer.from(iconSvg));

  // Save in src/assets
  fs.writeFileSync(path.join(assetsDir, 'logo.webp'), webpBuffer);
  fs.writeFileSync(path.join(assetsDir, 'GenZbook logo.webp'), webpBuffer);
  fs.writeFileSync(path.join(assetsDir, 'icon.webp'), iconWebp);

  console.log('✨ All GenZbook logos, webp icons, and assets generated cleanly!');
}

generateAll().catch(console.error);
