import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Logo from 'common/components/Logo';
import { ROOT_ELEMENT_ID } from './constants';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/base.css';

const root = document.getElementById(ROOT_ELEMENT_ID);
if (!root) {
  throw new Error('index.html has no #root element');
}

createRoot(root).render(
  <StrictMode>
    <Logo />
  </StrictMode>,
);
