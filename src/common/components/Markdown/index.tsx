import ReactMarkdown from 'react-markdown';
import { REMARK_PLUGINS } from './constants';
import { ELEMENT_COMPONENT_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { MarkdownProps } from './types';

export default function Markdown({ children, className = '' }: MarkdownProps) {
  return (
    <div className={`${styles.markdown} ${className}`}>
      <ReactMarkdown
        remarkPlugins={REMARK_PLUGINS}
        components={ELEMENT_COMPONENT_MAPPER}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
