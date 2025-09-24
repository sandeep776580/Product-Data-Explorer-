import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity()
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index({ unique: true })
  @Column()
  source_id: string;

  @Column()
  title: string;

  @Column({ nullable: true })
  author: string;

  @Column('numeric', { nullable: true })
  price: number;

  @Column({ nullable: true })
  currency: string;

  @Column({ nullable: true })
  image_url: string;

  @Index({ unique: true })
  @Column({ nullable: true })
  source_url: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'timestamptz', nullable: true })
  last_scraped_at: Date;
}
