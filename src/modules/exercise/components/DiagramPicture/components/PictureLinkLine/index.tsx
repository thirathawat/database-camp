import type { PictureLink } from 'modules/exercise/utils/layoutDiagram/types';
import { MANY_PATH, ONE_PATH } from './constants';
import styles from './styles.module.css';

export default function PictureLinkLine({ points, ends }: PictureLink) {
  return (
    <g className={styles.link}>
      <polyline points={points.join(' ')} />
      {ends.map(({ x, y, angle, isMany }, index) => (
        <path
          key={`end-${index}`}
          d={isMany ? MANY_PATH : ONE_PATH}
          transform={`translate(${x} ${y}) rotate(${angle})`}
        />
      ))}
    </g>
  );
}
