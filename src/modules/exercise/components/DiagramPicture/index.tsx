import { PICTURE_SIZE } from 'modules/exercise/constants';
import layoutDiagram from 'modules/exercise/utils/layoutDiagram';
import PictureLinkLine from './components/PictureLinkLine';
import PictureTableBox from './components/PictureTableBox';
import useElementWidth from './hooks/useElementWidth';
import styles from './styles.module.css';
import type { DiagramPictureProps } from './types';

/** Decorative: the cards say everything that it shows. */
export default function DiagramPicture({ diagram }: DiagramPictureProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const layout =
    width > 0 && diagram.tables.length > 0
      ? layoutDiagram({ diagram, width })
      : undefined;
  const drawnWidth = layout ? Math.min(width, layout.width) : 0;

  return (
    <div ref={ref} className={styles.picture} aria-hidden="true">
      {layout && (
        <svg
          width={drawnWidth}
          height={(layout.height * drawnWidth) / layout.width}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          fontSize={PICTURE_SIZE.fontSize}
        >
          {layout.links.map((link, index) => (
            <PictureLinkLine key={`link-${index}`} {...link} />
          ))}
          {layout.tables.map((table, index) => (
            <PictureTableBox key={`table-${index}`} {...table} />
          ))}
        </svg>
      )}
    </div>
  );
}
