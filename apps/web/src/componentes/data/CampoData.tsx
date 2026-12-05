import { useEffect, useRef, useState } from 'react';
import { dataBr, dataIso, hoje, mascaraData } from '../../utils/datas';
import { mascararCampo } from '../../utils/mascaras';
import { Calendario } from './Calendario';
import { abrirCalendario } from './posicao';

interface Props {
  rotulo: string;
  /** Nome no formulário; o valor enviado é "AAAA-MM-DD". */
  name?: string;
  /** Datas em "AAAA-MM-DD". */
  value?: string;
  defaultValue?: string;
  max?: string;
  required?: boolean;
  className?: string;
  aoMudar?: (iso: string) => void;
}

/**
 * Data sempre em dia/mês/ano, digitada ou escolhida no calendário em português.
 * O campo de data do navegador segue o idioma instalado nele, por isso não é usado.
 */
export function CampoData({ rotulo, name, value, defaultValue = '', max, required, className = '', aoMudar }: Props) {
  const [texto, setTexto] = useState(dataBr(value ?? defaultValue));
  const campo = useRef<HTMLInputElement>(null);
  const calendario = useRef<HTMLDivElement>(null);
  const iso = dataIso(texto);

  // Data trocada por fora (por exemplo, ao escolher uma aula já registrada).
  useEffect(() => {
    if (value !== undefined) setTexto((atual) => (dataIso(atual) === value ? atual : dataBr(value)));
  }, [value]);

  useEffect(() => {
    const elemento = campo.current!;
    elemento.setCustomValidity(
      !texto ? '' : !iso ? 'Informe a data como dia/mês/ano, por exemplo 25/03/1990.' : max && iso > max ? (max === hoje() ? 'A data não pode ser futura.' : `A data não pode ser posterior a ${dataBr(max)}.`) : '',
    );
    // Atualiza o aviso abaixo do campo, inclusive quando a data vem do calendário.
    elemento.dispatchEvent(new Event('change', { bubbles: true }));
  }, [texto, iso, max]);

  function definir(novo: string) {
    setTexto(novo);
    aoMudar?.(dataIso(novo));
  }

  return (
    <div className={className}>
      <label className="block">
        {rotulo}
        <span className="relative block">
          <input ref={campo} className="campo pr-11" data-campo={name} inputMode="numeric" placeholder="dd/mm/aaaa" autoComplete="off" required={required}
            value={texto}
            onChange={(e) => {
              mascararCampo(e.target, mascaraData);
              definir(e.target.value);
            }} />
          <button type="button" aria-label={`Abrir calendário: ${rotulo}`} className="absolute right-1 top-2 rounded px-2 py-1"
            onClick={(e) => {
              e.preventDefault();
              abrirCalendario(calendario.current!, e.currentTarget);
            }}>
            📅
          </button>
        </span>
        {name && <input type="hidden" name={name} value={iso} />}
      </label>
      {/* Fora do <label>, para um clique no calendário não ser repassado ao campo. */}
      <Calendario janela={calendario} valor={iso} max={max} escolher={(novo) => definir(dataBr(novo))} />
    </div>
  );
}
