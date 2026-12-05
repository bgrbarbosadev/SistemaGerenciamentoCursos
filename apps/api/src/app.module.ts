import { Module } from '@nestjs/common';
import { CommonsModule } from './commons/commons.module';
import { AppConfigModule } from './config/config.module';
import { PessoaModule } from './modules/pessoa/pessoa.module';
import { AlunoModule } from './modules/aluno/aluno.module';
import { ProfessorModule } from './modules/professor/professor.module';
import { CursoModule } from './modules/curso/curso.module';
import { TurmaModule } from './modules/turma/turma.module';
import { MatriculaModule } from './modules/matricula/matricula.module';
import { PresencaModule } from './modules/presenca/presenca.module';
import { ConteudoModule } from './modules/conteudo/conteudo.module';
import { RecadoModule } from './modules/recado/recado.module';
import { CertificadoModule } from './modules/certificado/certificado.module';
import { EnderecoModule } from './modules/endereco/endereco.module';
import { PainelModule } from './modules/painel/painel.module';
import { BackupModule } from './modules/backup/backup.module';
import { EnvioModule } from './modules/envio/envio.module';
import { SecurityModule } from './security/security.module';

@Module({
  imports: [
    AppConfigModule,
    CommonsModule,
    SecurityModule,
    PessoaModule,
    AlunoModule,
    ProfessorModule,
    CursoModule,
    TurmaModule,
    MatriculaModule,
    PresencaModule,
    ConteudoModule,
    RecadoModule,
    CertificadoModule,
    PainelModule,
    EnderecoModule,
    BackupModule,
    EnvioModule,
  ],
})
export class AppModule {}
