import { ArgumentsHost, Catch, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '@prisma/client';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExcecaoFilter extends BaseExceptionFilter {
  catch(erro: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const traducao = {
      P2002: new ConflictException('Já existe um registro com estes dados'),
      P2003: new BadRequestException('O registro faz referência a algo que não existe'),
      P2025: new NotFoundException('Registro não encontrado'),
    }[erro.code];
    super.catch(traducao ?? erro, host);
  }
}
