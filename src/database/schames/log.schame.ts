// src/notifications/schemas/notification.schema.ts

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type LogDocument = Log & Document;

@Schema({ timestamps: { createdAt: 'created_at' } })
export class Log {
  @Prop({ type: Number, required: true })
  user_id: number;//từ bên entities của users

  @Prop({
    type: String,
    
    required: true,
  })
  action: string

  @Prop({ type: Number, default: 0 })
  type: number;//từ bên entities của users

  @Prop({ type: String })
  entity_name: string;

  @Prop({ type: Number, default: 0 })
  related_id: number;//từ bên entities của users

    @Prop({ type: Object })   // <-- đây là cách đúng
    old_data?: Record<string, any>;

    @Prop({ type: Object })
    new_data?: Record<string, any>;

    @Prop({ type: String })
    ip_address?: string;

    @Prop({ type: String })
    user_agent?: string;

    @Prop({ type: Date, default: Date.now })
    created_at: Date;

}

export const LogSchema = SchemaFactory.createForClass(Log);
LogSchema.set('toJSON', {
  virtuals: true
});

LogSchema.set('toObject', {
  virtuals: true
});