import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth/auth.guard';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsuariosModule } from './usuarios/usuarios.module';
import { FasesModule } from './fases/fases.module';
import { SectoresModule } from './sectores/sectores.module';
import { FlujoCaudalModule } from './flujo-caudal/flujo-caudal.module';
import { PozosModule } from './pozos/pozos.module';
import { RiesgoCorporativoModule } from './riesgo-corporativo/riesgo-corporativo.module';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AiModule } from './ai/ai.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { CatalogoPozosModule } from './catalogo-pozos/catalogo-pozos.module';
import { DivisionesModule } from './divisiones/divisiones.module';
import { CatalogoSondasModule } from './catalogo-sondas/catalogo-sondas.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT as string, 10) || 5432,
      username: process.env.DB_USER || 'admin',
      password: process.env.DB_PASSWORD || 'password123',
      database: process.env.DB_NAME || 'formularioweb_db',
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'production', // Auto-create schema ONLY for development
    }),
    UsuariosModule, FasesModule, SectoresModule, FlujoCaudalModule, PozosModule, RiesgoCorporativoModule, AuthModule, AiModule, WebhooksModule, CatalogoPozosModule, DivisionesModule, CatalogoSondasModule],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
  ],
})
export class AppModule {}
