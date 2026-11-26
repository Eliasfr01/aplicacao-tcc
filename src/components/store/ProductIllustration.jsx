import PropTypes from 'prop-types';
import Box from '@mui/material/Box';

/**
 * Ilustração neutra por categoria, usada enquanto não houver foto real do produto.
 * Para usar uma foto, acrescente "image": "products/<arquivo>" ao produto em products.json
 * e coloque o arquivo em public/products/.
 */

const NAVY = '#1E2939';
const BLUE = '#0195FF';
const LIGHT = '#CFE3F5';

const drawings = {
  'Placas de Vídeo': (
    <>
      <rect x="18" y="38" width="124" height="54" rx="6" fill={NAVY} />
      <rect x="18" y="92" width="80" height="8" rx="2" fill="#C9A227" />
      <circle cx="54" cy="65" r="20" fill="#2B3A50" stroke={LIGHT} strokeWidth="2" />
      <circle cx="106" cy="65" r="20" fill="#2B3A50" stroke={LIGHT} strokeWidth="2" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a}>
          <line x1="54" y1="65" x2={54 + 16 * Math.cos((a * Math.PI) / 180)} y2={65 + 16 * Math.sin((a * Math.PI) / 180)} stroke={BLUE} strokeWidth="3" strokeLinecap="round" />
          <line x1="106" y1="65" x2={106 + 16 * Math.cos((a * Math.PI) / 180)} y2={65 + 16 * Math.sin((a * Math.PI) / 180)} stroke={BLUE} strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <rect x="142" y="44" width="6" height="42" rx="2" fill="#8A94A6" />
    </>
  ),
  'Fones de Ouvido': (
    <>
      <path d="M45 88 V70 a35 35 0 0 1 70 0 V88" fill="none" stroke={NAVY} strokeWidth="8" strokeLinecap="round" />
      <rect x="32" y="78" width="26" height="40" rx="10" fill={NAVY} />
      <rect x="102" y="78" width="26" height="40" rx="10" fill={NAVY} />
      <rect x="38" y="86" width="14" height="24" rx="6" fill={BLUE} />
      <rect x="108" y="86" width="14" height="24" rx="6" fill={BLUE} />
    </>
  ),
  Teclados: (
    <>
      <rect x="14" y="48" width="132" height="58" rx="8" fill={NAVY} />
      {[0, 1, 2].map((row) =>
        Array.from({ length: 10 }).map((_, i) => (
          <rect key={`${row}-${i}`} x={22 + i * 12} y={56 + row * 13} width="9" height="9" rx="2" fill={row === 1 && i % 3 === 0 ? BLUE : '#3A4A62'} />
        )),
      )}
      <rect x="46" y="95" width="68" height="6" rx="2" fill="#3A4A62" />
    </>
  ),
  Monitores: (
    <>
      <rect x="18" y="26" width="124" height="76" rx="6" fill={NAVY} />
      <rect x="24" y="32" width="112" height="64" rx="3" fill="url(#screen)" />
      <rect x="74" y="102" width="12" height="16" fill="#3A4A62" />
      <rect x="54" y="118" width="52" height="6" rx="3" fill={NAVY} />
      <defs>
        <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0B4F8A" />
          <stop offset="1" stopColor={BLUE} />
        </linearGradient>
      </defs>
    </>
  ),
  Mouses: (
    <>
      <rect x="54" y="24" width="52" height="96" rx="26" fill={NAVY} />
      <line x1="80" y1="26" x2="80" y2="62" stroke="#3A4A62" strokeWidth="2" />
      <rect x="76" y="38" width="8" height="16" rx="4" fill={BLUE} />
    </>
  ),
  Processadores: (
    <>
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} fill="#C9A227">
          <rect x={44 + i * 10} y="22" width="4" height="12" />
          <rect x={44 + i * 10} y="114" width="4" height="12" />
          <rect x="34" y={32 + i * 10} width="12" height="4" />
          <rect x="114" y={32 + i * 10} width="12" height="4" />
        </g>
      ))}
      <rect x="44" y="32" width="72" height="84" rx="6" fill={NAVY} />
      <rect x="58" y="48" width="44" height="52" rx="4" fill="#8A94A6" />
      <rect x="64" y="54" width="32" height="40" rx="2" fill={LIGHT} />
    </>
  ),
};

export default function ProductIllustration({ category, brand, image, alt }) {
  if (image) {
    return (
      <Box component="img" src={image} alt={alt} loading="eager" sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    );
  }
  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      <Box component="svg" viewBox="0 0 160 148" role="img" aria-label={alt} sx={{ width: '72%', height: '72%', position: 'absolute', inset: 0, m: 'auto' }}>
        {drawings[category]}
      </Box>
      {brand && (
        <Box
          component="span"
          sx={{
            position: 'absolute',
            left: 12,
            top: 10,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 0.6,
            color: 'text.secondary',
            textTransform: 'uppercase',
          }}
        >
          {brand}
        </Box>
      )}
    </Box>
  );
}

ProductIllustration.propTypes = {
  category: PropTypes.string.isRequired,
  brand: PropTypes.string,
  image: PropTypes.string,
  alt: PropTypes.string.isRequired,
};
