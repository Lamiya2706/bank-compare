import { ChakraProvider } from '@chakra-ui/react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { system } from './theme';
import './styles/base.css';
import './styles/forms.css';
import './styles/site.css';
import './styles/sections.css';

createRoot(document.getElementById('root')!).render(<ChakraProvider value={system}><App /></ChakraProvider>);
