import PropTypes from 'prop-types';
import { TECHNIQUES } from '../../config/experiment';
import BlankLoader from './BlankLoader';
import StaticTextLoader from './StaticTextLoader';
import SpinnerLoader from './SpinnerLoader';
import ProgressBarLoader from './ProgressBarLoader';
import SkeletonLoader from './SkeletonLoader';

/**
 * Ponto único de troca das estratégias (RNF03): o fluxo da loja só pede
 * "mostre o feedback da técnica X nesta área", sem conhecer cada componente.
 * A Optimistic UI não tem componente de espera: ela não bloqueia a interface,
 * e o seu comportamento está na lógica da loja (useShop).
 */
export default function LoadingFeedback({ technique, area, minHeight, skeletonCount = 6, startedAt }) {
  switch (technique) {
    case TECHNIQUES.BLANK:
      return <BlankLoader minHeight={minHeight} />;
    case TECHNIQUES.STATIC:
      return <StaticTextLoader minHeight={minHeight} />;
    case TECHNIQUES.SPINNER:
      return <SpinnerLoader minHeight={minHeight} />;
    case TECHNIQUES.PROGRESS:
      return <ProgressBarLoader minHeight={minHeight} width={area === 'cart' ? '80%' : '60%'} startedAt={startedAt} />;
    case TECHNIQUES.SKELETON:
      return <SkeletonLoader variant={area} count={skeletonCount} />;
    default:
      return null;
  }
}

LoadingFeedback.propTypes = {
  technique: PropTypes.oneOf(Object.values(TECHNIQUES)).isRequired,
  area: PropTypes.oneOf(['grid', 'cart']).isRequired,
  minHeight: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  skeletonCount: PropTypes.number,
  startedAt: PropTypes.number,
};
