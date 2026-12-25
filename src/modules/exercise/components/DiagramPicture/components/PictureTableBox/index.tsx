import { PICTURE_SIZE } from 'modules/exercise/constants';
import type { PictureTable } from 'modules/exercise/utils/layoutDiagram/types';
import styles from './styles.module.css';

export default function PictureTableBox({
  x,
  y,
  width,
  height,
  lines,
}: PictureTable) {
  const { lineHeight } = PICTURE_SIZE;
  const firstLine = y + height / 2 - ((lines.length - 1) * lineHeight) / 2;

  return (
    <g className={styles.table}>
      <rect x={x} y={y} width={width} height={height} rx="18" />
      <text textAnchor="middle" dominantBaseline="central">
        {lines.map((line, index) => (
          <tspan
            key={`line-${index}`}
            x={x + width / 2}
            y={firstLine + index * lineHeight}
          >
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}
