// Generates a clean SVG data URL representing a static UPI / Payment QR code placeholder
function generateDummyQrDataUrl() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <rect width="200" height="200" fill="#ffffff"/>
  <rect x="8" y="8" width="184" height="184" fill="none" stroke="#e2e8f0" stroke-width="2" rx="8"/>
  <!-- Top-left finder -->
  <rect x="20" y="20" width="44" height="44" fill="#0f172a" rx="4"/>
  <rect x="27" y="27" width="30" height="30" fill="#ffffff" rx="2"/>
  <rect x="34" y="34" width="16" height="16" fill="#0f172a" rx="1"/>
  <!-- Top-right finder -->
  <rect x="136" y="20" width="44" height="44" fill="#0f172a" rx="4"/>
  <rect x="143" y="27" width="30" height="30" fill="#ffffff" rx="2"/>
  <rect x="150" y="34" width="16" height="16" fill="#0f172a" rx="1"/>
  <!-- Bottom-left finder -->
  <rect x="20" y="136" width="44" height="44" fill="#0f172a" rx="4"/>
  <rect x="27" y="143" width="30" height="30" fill="#ffffff" rx="2"/>
  <rect x="34" y="150" width="16" height="16" fill="#0f172a" rx="1"/>
  <!-- Timing & data modules -->
  <rect x="74" y="22" width="10" height="10" fill="#0f172a"/>
  <rect x="94" y="22" width="10" height="10" fill="#0f172a"/>
  <rect x="114" y="22" width="10" height="10" fill="#0f172a"/>
  <rect x="84" y="34" width="10" height="10" fill="#0f172a"/>
  <rect x="104" y="34" width="10" height="10" fill="#0f172a"/>
  <rect x="74" y="46" width="18" height="10" fill="#0f172a"/>
  <rect x="102" y="46" width="22" height="10" fill="#0f172a"/>
  <rect x="22" y="74" width="10" height="10" fill="#0f172a"/>
  <rect x="42" y="74" width="10" height="10" fill="#0f172a"/>
  <rect x="64" y="74" width="12" height="12" fill="#0f172a"/>
  <rect x="86" y="74" width="28" height="28" fill="#4f46e5" rx="6"/>
  <text x="100" y="92" font-family="sans-serif" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">UPI</text>
  <rect x="124" y="74" width="10" height="10" fill="#0f172a"/>
  <rect x="146" y="74" width="12" height="10" fill="#0f172a"/>
  <rect x="168" y="74" width="10" height="10" fill="#0f172a"/>
  <rect x="22" y="94" width="20" height="10" fill="#0f172a"/>
  <rect x="52" y="94" width="22" height="10" fill="#0f172a"/>
  <rect x="124" y="94" width="18" height="10" fill="#0f172a"/>
  <rect x="154" y="94" width="24" height="10" fill="#0f172a"/>
  <rect x="22" y="114" width="10" height="10" fill="#0f172a"/>
  <rect x="44" y="114" width="20" height="10" fill="#0f172a"/>
  <rect x="74" y="114" width="12" height="10" fill="#0f172a"/>
  <rect x="96" y="114" width="14" height="10" fill="#0f172a"/>
  <rect x="122" y="114" width="20" height="10" fill="#0f172a"/>
  <rect x="154" y="114" width="10" height="10" fill="#0f172a"/>
  <rect x="170" y="114" width="10" height="10" fill="#0f172a"/>
  <rect x="74" y="136" width="14" height="10" fill="#0f172a"/>
  <rect x="98" y="136" width="10" height="10" fill="#0f172a"/>
  <rect x="118" y="136" width="22" height="10" fill="#0f172a"/>
  <rect x="150" y="136" width="12" height="12" fill="#0f172a"/>
  <rect x="170" y="136" width="10" height="10" fill="#0f172a"/>
  <rect x="74" y="154" width="10" height="10" fill="#0f172a"/>
  <rect x="94" y="154" width="20" height="10" fill="#0f172a"/>
  <rect x="126" y="154" width="10" height="10" fill="#0f172a"/>
  <rect x="146" y="154" width="16" height="10" fill="#0f172a"/>
  <rect x="74" y="170" width="22" height="10" fill="#0f172a"/>
  <rect x="106" y="170" width="14" height="10" fill="#0f172a"/>
  <rect x="132" y="170" width="20" height="10" fill="#0f172a"/>
  <rect x="162" y="170" width="18" height="10" fill="#0f172a"/>
</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

module.exports = { generateDummyQrDataUrl };
