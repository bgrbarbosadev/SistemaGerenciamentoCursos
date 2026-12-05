// Entrada na Vercel: o sistema roda como uma função, e as telas são entregues como arquivos estáticos.
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { AppModule } from './app.module';
import { configurarApp } from './app.setup';
import { rotaOriginal } from './rota';

type Tratador = (requisicao: IncomingMessage, resposta: ServerResponse) => void;

let pronto: Promise<Tratador> | undefined;

async function criar(): Promise<Tratador> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { abortOnError: false });
  configurarApp(app);
  await app.init();
  return app.getHttpAdapter().getInstance();
}

/** A aplicação é montada no primeiro pedido e reaproveitada enquanto a função estiver viva. */
export async function manipulador(requisicao: IncomingMessage, resposta: ServerResponse) {
  pronto ??= criar().catch((erro) => {
    pronto = undefined;
    throw erro;
  });
  requisicao.url = rotaOriginal(requisicao.url ?? '/');
  (await pronto)(requisicao, resposta);
}
