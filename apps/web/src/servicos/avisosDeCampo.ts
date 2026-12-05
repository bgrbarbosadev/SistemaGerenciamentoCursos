/**
 * Ao salvar com campos inválidos, mostra o aviso abaixo de cada um, no lugar do balão do navegador.
 * Vale para todos os formulários: basta o campo ter `required` (ou outra regra) e estar dentro de um <label>.
 */
type Campo = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const avisos = new WeakMap<Element, HTMLElement>();
let proximo = 0;

function mensagem(campo: Campo): string {
  const v = campo.validity;
  if (v.valueMissing) {
    if (campo.type === 'checkbox') return 'Marque esta opção para continuar.';
    if (campo.type === 'file') return 'Escolha um arquivo.';
    if (campo instanceof HTMLSelectElement) return 'Campo obrigatório: escolha uma opção.';
    if (v.badInput) return 'Informe um valor válido.';
    return 'Campo obrigatório.';
  }
  if (v.customError) return campo.validationMessage;
  const entrada = campo as HTMLInputElement;
  if (v.typeMismatch) return campo.type === 'email' ? 'Informe um e-mail válido.' : 'Informe um endereço completo, começando por https://';
  if (v.patternMismatch) return `Formato inválido. Esperado: ${campo.title}.`;
  if (v.tooShort) return `Use ao menos ${entrada.minLength} caracteres.`;
  if (v.rangeUnderflow) return `O menor valor permitido é ${entrada.min}.`;
  if (v.rangeOverflow) return campo.type === 'date' ? 'A data não pode ser futura.' : `O maior valor permitido é ${entrada.max}.`;
  return 'Informe um valor válido.';
}

function mostrar(campo: Campo) {
  let aviso = avisos.get(campo);
  if (!aviso?.isConnected) {
    aviso = document.createElement('span');
    aviso.id = `aviso-campo-${++proximo}`;
    aviso.className = 'aviso-campo';
    // Dentro do <label>, o aviso acompanha o campo e some junto com ele.
    (campo.closest('label') ?? campo.parentElement!).append(aviso);
    avisos.set(campo, aviso);
  }
  aviso.textContent = mensagem(campo);
  campo.setAttribute('aria-invalid', 'true');
  campo.setAttribute('aria-describedby', aviso.id);
}

function revisar(evento: Event) {
  const campo = evento.target as Campo;
  if (!avisos.has(campo)) return;
  if (!campo.validity.valid) return mostrar(campo);
  avisos.get(campo)!.remove();
  avisos.delete(campo);
  campo.removeAttribute('aria-invalid');
  campo.removeAttribute('aria-describedby');
}

export function ativarAvisosDeCampo() {
  let focar = true;
  document.addEventListener(
    'invalid',
    (evento) => {
      evento.preventDefault();
      const campo = evento.target as Campo;
      mostrar(campo);
      // Leva a tela ao primeiro campo com problema.
      if (focar) {
        focar = false;
        campo.focus();
        setTimeout(() => (focar = true));
      }
    },
    true,
  );
  document.addEventListener('input', revisar, true);
  document.addEventListener('change', revisar, true);
}
