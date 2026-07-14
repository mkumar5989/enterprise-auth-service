import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../common/enums/role.enum';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly repo: Repository<User>) {}
  create(email: string, passwordHash: string): Promise<User> {
    return this.repo.save(this.repo.create({ email: email.toLowerCase(), passwordHash }));
  }
  findByEmail(email: string): Promise<User | null> { return this.repo.findOneBy({ email: email.toLowerCase() }); }
  async findById(id: string): Promise<User> {
    const user = await this.repo.findOneBy({ id });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
  async updateRoles(id: string, roles: Role[]): Promise<User> {
    const user = await this.findById(id);
    user.roles = roles;
    return this.repo.save(user);
  }
}
