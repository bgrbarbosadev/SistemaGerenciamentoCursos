import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { Avisos } from './componentes/avisos/Avisos';
import { Confirmacao } from './componentes/janela/Confirmacao';
import './estilos.css';
import { Rotas } from './rotas';
import { ativarAvisosDeCampo } from './servicos/avisosDeCampo';
import './servicos/tema';

ativarAvisosDeCampo();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Confirmacao />
    <Avisos />
    <BrowserRouter>
      <Rotas />
    </BrowserRouter>
  </StrictMode>,
);
