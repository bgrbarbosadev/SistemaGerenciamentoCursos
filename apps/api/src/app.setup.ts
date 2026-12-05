import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PrismaExcecaoFilter } from './commons/erros/prisma-excecao.filter';
import type { Env } from './config/env';

export function configurarApp(app: NestExpressApplication) {
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  const proxies = config.get('TRUST_PROXY', { infer: true });
  // Atrás de túnel ou proxy, o endereço real do visitante vem no cabeçalho.
  if (proxies) app.set('trust proxy', proxies);

  app.setGlobalPrefix('api');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'frame-src': ["'self'", 'blob:', 'https://www.youtube-nocookie.com'],
          // Envio direto de arquivos ao Vercel Blob.
          'connect-src': ["'self'", 'https://vercel.com', 'https://*.blob.vercel-storage.com'],
          'upgrade-insecure-requests': null,
        },
      },
    }),
  );
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new PrismaExcecaoFilter(app.get(HttpAdapterHost).httpAdapter));
  // Na Vercel as telas são entregues por ela, fora do servidor.
  if (config.get('NODE_ENV', { infer: true }) !== 'development' && !process.env.VERCEL) servirTelas(app, resolve(config.get('WEB_DIR', { infer: true })));
  app.enableShutdownHooks();
}

/** Em produção, um único processo entrega a API e as telas. */
function servirTelas(app: NestExpressApplication, pasta: string) {
  const pagina = join(pasta, 'index.html');
  if (!existsSync(pagina)) throw new Error(`Telas não encontradas em ${pasta}. Rode "npm run build".`);
  app.useStaticAssets(pasta);
  app.use((requisicao: Request, resposta: Response, proximo: NextFunction) => {
    const ehPagina = requisicao.method === 'GET' && !/^\/api(\/|$)/.test(requisicao.path) && requisicao.accepts('html');
    if (ehPagina) resposta.sendFile(pagina);
    else proximo();
  });
}
