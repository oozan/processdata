import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MillsModule } from './mills/mills.module';
import { TagsModule } from './tags/tags.module';
import { RouterModule } from '@nestjs/core';
import { routes } from './routes';
import { TagValuesModule } from './tagvalues/tagvalues.module';
import { TagMetadataModule } from './tagmetadata/tagmetadata.module';
import { ControlValuesModule } from './controlvalues/controlvalues.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getConnectionOptions } from 'typeorm';
import { TagLastValuesModule } from './taglastvalues/taglastavlues.module';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: async () =>
        Object.assign(await getConnectionOptions(), {
          autoLoadEntities: true,
        }),
    }),
    RouterModule.register(routes), // setup the routes,
    MillsModule,
    TagsModule,
    TagMetadataModule,
    TagValuesModule,
    TagLastValuesModule,
    ControlValuesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
