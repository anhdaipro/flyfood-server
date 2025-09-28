import { ApiProperty } from '@nestjs/swagger';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('files')
export class FileUploadEntity {
    @PrimaryGeneratedColumn('uuid')
    @ApiProperty({ description: 'ID tự động tăng của phòng ban' })
    id: string;

    @Column()
    token: string;

    @Column()
    filePath: string;

    @Column({  })
    owner_id: number; // ID user upload file (cho authorization)
}