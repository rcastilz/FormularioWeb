import { Controller, Post, Body, Get, Req, Headers, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('n8n-webhooks')
@ApiBearerAuth()
@Controller('webhooks')
export class WebhooksController {

  @Post('n8n-trigger')
  @ApiOperation({ summary: 'Endpoint para recibir triggers de n8n Cloud' })
  async handleN8nTrigger(
    @Headers('authorization') authHeader: string,
    @Body() payload: any
  ) {
    // Validar token simple para webhooks
    if (authHeader !== `Bearer n8n-secret-token`) {
      throw new UnauthorizedException('Token inválido para webhook');
    }

    console.log('Webhook recibido desde n8n:', payload);
    
    // Aquí iría la lógica de integración, por ejemplo, iniciar una sincronización
    return { status: 'success', message: 'Webhook procesado correctamente' };
  }
}
