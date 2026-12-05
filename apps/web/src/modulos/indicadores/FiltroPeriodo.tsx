import { CampoData } from '../../componentes/data/CampoData';
import { Botao } from '../../componentes/ui';
import { hoje } from '../../utils/datas';
import type { Periodo } from './periodo';

export function FiltroPeriodo({ periodo, mudar }: { periodo: Periodo; mudar: (periodo: Periodo) => void }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start print:hidden">
      <CampoData rotulo="Aulas de" name="de" className="sm:w-48" max={hoje()} value={periodo.de} aoMudar={(de) => mudar({ ...periodo, de })} />
      <CampoData rotulo="Até" name="ate" className="sm:w-48" max={hoje()} value={periodo.ate} aoMudar={(ate) => mudar({ ...periodo, ate })} />
      <Botao variante="secundario" type="button" className="bg-white sm:mt-7 sm:w-auto sm:py-2" disabled={!periodo.de && !periodo.ate}
        onClick={() => mudar({ de: '', ate: '' })}>
        Limpar filtro
      </Botao>
    </div>
  );
}
