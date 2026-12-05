// Entrada na Vercel: o sistema roda como uma função, e as telas são entregues como arquivos estáticos.
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { descreverFalha } from './falha';
import { rotaOriginal } from './rota';

type Tratador = (requisicao: IncomingMessage, resposta: ServerResponse) => void;

let pronto: Promise<Tratador> | undefined;

async function criar(): Promise<Tratador> {
  // Carregados aqui porque a configuração é validada na carga do módulo, e a falha precisa ser capturada.
  const { NestFactory } = await import('@nestjs/core');
  const { AppModule } = await import('./app.module');
  const { configurarApp } = await import('./app.setup');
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
  let tratar: Tratador;
  try {
    tratar = await pronto;
  } catch (erro) {
    console.error(erro);
    resposta.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    resposta.end(JSON.stringify({ statusCode: 500, message: `O servidor não iniciou: ${descreverFalha(erro)}` }));
    return;
  }
  tratar(requisicao, resposta);
}
