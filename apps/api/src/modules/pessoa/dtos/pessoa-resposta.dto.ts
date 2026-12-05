import { ehMenor, paraTexto } from '../../../commons/validadores/datas';
import type { Pessoa } from '../pessoa.entity';

export type PessoaRespostaDto = Omit<Pessoa, 'dataNascimento' | 'consentimentoEm'> & {
  dataNascimento: string | null;
  menor: boolean;
  consentimento: boolean;
};

export function responderPessoa({ dataNascimento, consentimentoEm, ...p }: Pessoa): PessoaRespostaDto {
  return {
    id: p.id, nomeCompleto: p.nomeCompleto, email: p.email, telefone: p.telefone,
    telefoneWhatsapp: p.telefoneWhatsapp, logradouro: p.logradouro, numero: p.numero,
    complemento: p.complemento, bairro: p.bairro, cidade: p.cidade, uf: p.uf, cep: p.cep,
    ministerio: p.ministerio, responsavelNome: p.responsavelNome, responsavelContato: p.responsavelContato,
    ehAluno: p.ehAluno, ehProfessor: p.ehProfessor, ativo: p.ativo,
    dataNascimento: paraTexto(dataNascimento),
    menor: !!dataNascimento && ehMenor(dataNascimento),
    consentimento: !!consentimentoEm,
  };
}
