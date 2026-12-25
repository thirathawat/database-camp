import type { Options } from 'react-markdown';
import ScrollableTable from './components/ScrollableTable';

/** What draws the elements that need more than the browser's own. */
export const ELEMENT_COMPONENT_MAPPER: Options['components'] = {
  table: ScrollableTable,
};
