import { MillsModule } from './mills/mills.module';
import { TagsModule } from './tags/tags.module';
import { Routes } from '@nestjs/core';
import { TagValuesModule } from './tagvalues/tagvalues.module';
import { TagMetadataModule } from './tagmetadata/tagmetadata.module';
import { ControlValuesModule } from './controlvalues/controlvalues.module';
import { TagLastValuesModule } from './taglastvalues/taglastavlues.module';

export const routes: Routes = [
  {
    path: '/mills',
    module: MillsModule,
    children: [
      {
        path: '/:id/controlvalues',
        module: ControlValuesModule,
      },
      {
        path: '/:value/tags',
        module: TagsModule,
        children: [
          {
            path: '/:tagid/metadata',
            module: TagMetadataModule,
          },
        ],
      },
      {
        path: '/:value/',
        module: TagValuesModule,
      },
      {
        path: '/:value/',
        module: TagLastValuesModule,
      },
    ],
  },
];
