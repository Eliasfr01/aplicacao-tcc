import { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Paper from '@mui/material/Paper';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import { Tune as TuneIcon } from '@mui/icons-material';
import {
  CATEGORIES,
  DEFAULT_FILTERS,
  PRICE_RANGES,
  attributeFiltersFor,
  brandsFor,
  countBy,
  sameFilters,
  withCategory,
} from '../../utils/catalog';
import products from '../../data/products.json';

const categoryCounts = countBy(products, 'category');
const STICKY_TOP = 80; // altura do cabeçalho (64) + margem
const BOTTOM_GAP = 16;

function Section({ title, children }) {
  return (
    <Box sx={{ py: 2 }}>
      <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 1 }}>{title}</Typography>
      {children}
    </Box>
  );
}

Section.propTypes = { title: PropTypes.string.isRequired, children: PropTypes.node.isRequired };

function OptionLabel({ label, count }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
      <span>{label}</span>
      {count !== undefined && (
        <Box component="span" sx={{ color: 'text.secondary', fontSize: 13 }}>
          {count}
        </Box>
      )}
    </Box>
  );
}

OptionLabel.propTypes = { label: PropTypes.string.isRequired, count: PropTypes.number };

const labelSx = { display: 'flex', mr: 0, '& .MuiFormControlLabel-label': { flex: 1, fontSize: 14 } };

function CheckItem({ label, count, checked, onChange }) {
  return (
    <FormControlLabel
      sx={labelSx}
      control={<Checkbox checked={checked} onChange={onChange} />}
      label={<OptionLabel label={label} count={count} />}
    />
  );
}

CheckItem.propTypes = {
  label: PropTypes.string.isRequired,
  count: PropTypes.number.isRequired,
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

/**
 * Mantém o painel dentro da área visível: a altura máxima acompanha a rolagem da página,
 * e o conteúdo dos filtros rola dentro do próprio painel.
 * Ajusta o estilo direto no elemento (sem re-renderizar o React) para não competir
 * com as animações durante a janela de 5 s.
 */
function useFitToViewport(ref, deps) {
  useEffect(() => {
    let frame = 0;
    const fit = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const top = Math.max(el.getBoundingClientRect().top, STICKY_TOP);
      el.style.maxHeight = `${Math.max(320, window.innerHeight - top - BOTTOM_GAP)}px`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(fit);
    };
    fit();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Painel de filtragem lateral (RF02), à esquerda da grade.
 * - Rolagem própria: os filtros rolam dentro do painel, e "Aplicar filtros" fica sempre visível.
 * - Filtros adaptáveis: ao escolher a categoria, aparecem os filtros específicos dela
 *   (ex.: DPI e formato para mouses; memória e chipset para placas de vídeo).
 * - O participante monta a seleção e clica em "Aplicar filtros": cada aplicação é uma
 *   microinteração crítica e dispara uma janela de latência de 5 s.
 * - Durante a espera (prop `locked`), os controles mantêm a aparência normal e apenas
 *   ignoram os cliques, para que nenhum sinal visual extra se some à técnica da rodada.
 */
export default function FilterSidebar({ draft, applied, onDraftChange, onApply, locked }) {
  const panelRef = useRef(null);
  const brands = brandsFor(draft.category);
  const attributeFilters = attributeFiltersFor(draft.category);
  useFitToViewport(panelRef, [draft.category]);

  const update = (next) => {
    if (!locked) onDraftChange(next);
  };

  const setCategory = (value) => update(withCategory(draft, value === 'all' ? null : value));

  const toggleBrand = (brand) => {
    const list = draft.brands.includes(brand) ? draft.brands.filter((b) => b !== brand) : [...draft.brands, brand];
    update({ ...draft, brands: list });
  };

  const toggleAttr = (key, value) => {
    const current = draft.attrs[key] ?? [];
    const list = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    update({ ...draft, attrs: { ...draft.attrs, [key]: list } });
  };

  const pristine = sameFilters(draft, applied);
  const isDefault = sameFilters(draft, DEFAULT_FILTERS) && sameFilters(applied, DEFAULT_FILTERS);

  const clear = () => {
    if (locked) return;
    if (sameFilters(applied, DEFAULT_FILTERS)) onDraftChange(DEFAULT_FILTERS);
    else onApply(DEFAULT_FILTERS);
  };

  return (
    <Paper
      ref={panelRef}
      variant="outlined"
      component="aside"
      aria-label="Filtros"
      sx={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2.5, py: 2, borderBottom: 1, borderColor: 'divider' }}>
        <TuneIcon fontSize="small" color="primary" />
        <Typography sx={{ fontSize: 16, fontWeight: 700 }}>Filtrar produtos</Typography>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', overscrollBehavior: 'contain', px: 2.5 }}>
        <Section title="Categoria">
          <RadioGroup value={draft.category ?? 'all'} onChange={(e) => setCategory(e.target.value)}>
            <FormControlLabel value="all" control={<Radio />} label={<OptionLabel label="Todas as categorias" count={products.length} />} sx={labelSx} />
            {CATEGORIES.map((c) => (
              <FormControlLabel key={c} value={c} control={<Radio />} label={<OptionLabel label={c} count={categoryCounts[c]} />} sx={labelSx} />
            ))}
          </RadioGroup>
        </Section>
        <Divider />

        {attributeFilters.length === 0 ? (
          <Typography sx={{ fontSize: 13, color: 'text.secondary', py: 2 }}>
            Escolha uma categoria para ver filtros específicos.
          </Typography>
        ) : (
          attributeFilters.map(({ key, label, options }) => (
            <Box key={key}>
              <Section title={label}>
                {options.map(({ value, count }) => (
                  <CheckItem
                    key={value}
                    label={value}
                    count={count}
                    checked={(draft.attrs[key] ?? []).includes(value)}
                    onChange={() => toggleAttr(key, value)}
                  />
                ))}
              </Section>
              <Divider />
            </Box>
          ))
        )}
        {attributeFilters.length === 0 && <Divider />}

        <Section title="Marca">
          {brands.map(({ brand, count }) => (
            <CheckItem key={brand} label={brand} count={count} checked={draft.brands.includes(brand)} onChange={() => toggleBrand(brand)} />
          ))}
        </Section>
        <Divider />

        <Section title="Faixa de preço">
          <RadioGroup value={draft.priceRange} onChange={(e) => update({ ...draft, priceRange: e.target.value })}>
            {PRICE_RANGES.map((r) => (
              <FormControlLabel key={r.id} value={r.id} control={<Radio />} label={r.label} sx={{ mr: 0, '& .MuiFormControlLabel-label': { fontSize: 14 } }} />
            ))}
          </RadioGroup>
        </Section>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, px: 2.5, py: 2, borderTop: 1, borderColor: 'divider' }}>
        <Button variant="contained" fullWidth onClick={() => !locked && onApply(draft)} disabled={pristine}>
          Aplicar filtros
        </Button>
        <Button variant="text" fullWidth onClick={clear} disabled={isDefault}>
          Limpar filtros
        </Button>
      </Box>
    </Paper>
  );
}

const filtersShape = PropTypes.shape({
  category: PropTypes.string,
  brands: PropTypes.arrayOf(PropTypes.string).isRequired,
  priceRange: PropTypes.string.isRequired,
  attrs: PropTypes.objectOf(PropTypes.arrayOf(PropTypes.string)).isRequired,
});

FilterSidebar.propTypes = {
  draft: filtersShape.isRequired,
  applied: filtersShape.isRequired,
  onDraftChange: PropTypes.func.isRequired,
  onApply: PropTypes.func.isRequired,
  locked: PropTypes.bool,
};
