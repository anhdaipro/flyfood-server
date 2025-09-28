import { MiddlewareConsumer, Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { databaseConfig } from '@config/database.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisClientModule } from './redis-client/redis-client.module';
import { BranchModule } from '@modules/branches/branch.module';
import { DepartmentModule } from '@modules/departments/department.module';
import { AuthModule } from '@modules/auth/auth.module';
import { UsersModule } from '@modules/users/users.module';
import { EmployeesModule } from '@modules/employees/employee.module';
import { SuppliersModule } from '@modules/suppliers/suppliers.module';
import { BatchModule } from '@modules/batches/batch.module';
import { ExternalProductMappingModule } from '@modules/external_product_mappings/external_product_mapping.module';
import { NotificationModule } from '@modules/notifications/notification.module';
import { GoodsReceiptModule } from '@modules/goods_receipt/goods_receipt.module';
import { InventoryModule } from '@modules/inventory/inventory.module';
import { OrdersModule } from '@modules/orders/orders.module';
import { PurchaseOrdersModule } from '@modules/purchase_orders/purchase-orders.module';
import { ProductModule } from '@modules/product/product.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { ProductSkuModule } from '@modules/product_sku/product_sku.module';
import { MaterialsConversionModule } from '@modules/materials_conversion/materials_conversion.module';
import { ProductSkuRecipesModule } from '@modules/product_sku_recipes/product_sku_recipe.module';
import { CompaniesModule } from '@modules/companies/companies.module';
import { AttributesModule } from '@modules/attributes/attributes.module';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from '@guards/auth.guard';
import { CategoriesModule } from '@modules/categories/categories.module';
import { UploadModule } from '@modules/uploads/upload.module';
import { PutawayModule } from '@modules/putaway_log/putaway_log.module';
import { MongooseModule } from '@nestjs/mongoose';
import { GlobalEntitySubscriber } from '@modules/log/global-entity.subscriber';
import { LogModule } from '@modules/log/log.module';
import { RequestContextMiddleware } from '@common/request-context/request-context.middleware';
import { RequestContextService } from '@common/request-context/request-context.service';
import { ProductionTrackingModule } from '@modules/production-tracking/production-tracking.module';
import { ProcessingStagesModule } from '@modules/processing_stages/processing-stages.module';
import { TeamTransfersModule } from '@modules/team-transfers/team-transfers.module';
import { TeamTransferRepository } from '@database/repositories/team_transfer.reposity';
import { TeamsModule } from '@modules/teams/teams.module';
import { PermissionModule } from '@modules/permission/permission.module';
import { SwaggerService } from './swagger.service';
import { PermissionsGuard } from '@guards/permission.guard';
import { RoleModule } from '@modules/roles/role.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    // Postgres Database
    TypeOrmModule.forRoot(databaseConfig.postgres),
     MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: databaseConfig.mongodb.uri,
      }),
      
    }),
    MailerModule.forRoot({
      transport: {
        host: 'smtp.example.com',
        port: 587,
        auth: { user: 'username', pass: 'password' },
      },
    }),
    RedisClientModule,
    BranchModule,
    DepartmentModule,
    AuthModule,
    UsersModule,
    EmployeesModule,
    AttributesModule,
    SuppliersModule,
    BatchModule,
    GoodsReceiptModule,
    ExternalProductMappingModule,
    InventoryModule,
    OrdersModule,
    PurchaseOrdersModule,
    SuppliersModule,
    ProductModule,
    ProductSkuModule,
    ProductSkuRecipesModule,
    MaterialsConversionModule,
    CompaniesModule,
    NotificationModule,
    CategoriesModule,
    SuppliersModule,
    UploadModule,
    BranchModule,
    PutawayModule,
    LogModule,
    OrdersModule,
    MaterialsConversionModule,
    ProcessingStagesModule,
    TeamTransfersModule,
    ProductionTrackingModule,
    TeamsModule,
    PermissionModule,
    RoleModule,
  ],
  controllers: [AppController],
  providers: [
    SwaggerService,
    GlobalEntitySubscriber,
    RequestContextService,
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard, // áp dụng toàn cục
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard, // Guard phân quyền áp dụng toàn cục
    },
  ],
})
export class AppModule {
   configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
