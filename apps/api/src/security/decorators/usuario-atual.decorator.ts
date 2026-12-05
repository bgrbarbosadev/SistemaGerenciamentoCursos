import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const UsuarioAtual = createParamDecorator(
  (_dado: unknown, contexto: ExecutionContext) => contexto.switchToHttp().getRequest().usuario,
);
