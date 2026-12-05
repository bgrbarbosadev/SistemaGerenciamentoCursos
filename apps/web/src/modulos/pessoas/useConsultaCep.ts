import { ChangeEvent, useRef, useState } from 'react';
import { api } from '../../servicos/api';

/** Com os 8 dígitos digitados, busca o endereço e preenche os campos, que continuam editáveis. */
export function useConsultaCep(inicial?: string | null) {
  const [avisoCep, setAvisoCep] = useState('');
  const ultimoCep = useRef(inicial?.replace(/\D/g, '') ?? '');

  async function consultarCep(evento: ChangeEvent<HTMLInputElement>) {
    const formulario = evento.target.form!;
    const cep = evento.target.value.replace(/\D/g, '');
    if (cep === ultimoCep.current) return;
    ultimoCep.current = cep;
    setAvisoCep('');
    if (cep.length !== 8) return;
    setAvisoCep('Consultando o CEP…');
    try {
      const endereco = await api<Record<'logradouro' | 'bairro' | 'cidade' | 'uf', string>>(`/enderecos/cep/${cep}`);
      // Resposta atrasada de um CEP que já foi trocado.
      if (ultimoCep.current !== cep) return;
      for (const [nome, valor] of Object.entries(endereco)) {
        const campo = formulario.elements.namedItem(nome) as HTMLInputElement;
        campo.value = valor;
        campo.dispatchEvent(new Event('input', { bubbles: true }));
      }
      setAvisoCep('');
      (formulario.elements.namedItem(endereco.logradouro ? 'numero' : 'logradouro') as HTMLInputElement).focus();
    } catch (falha) {
      if (ultimoCep.current !== cep) return;
      ultimoCep.current = '';
      setAvisoCep((falha as Error).message);
    }
  }

  return { avisoCep, consultarCep };
}
