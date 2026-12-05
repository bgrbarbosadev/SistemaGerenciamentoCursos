// Atualiza a estrutura do banco durante a publicação na Vercel. As prévias de outras branches não mexem no banco.
import { execSync } from 'node:child_process';

if (process.env.VERCEL_ENV === 'production') {
  execSync('npm run db:deploy', { stdio: 'inherit' });
} else {
  console.log('Fora da publicação de produção: o banco não é alterado.');
}
