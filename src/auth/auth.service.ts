import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { AuditService } from '../audit/audit.service';
import { RedisService } from '../redis/redis.service';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './jwt-payload.interface';

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersService, private readonly jwt: JwtService, private readonly config: ConfigService, private readonly redis: RedisService, private readonly audit: AuditService) {}

  async register(dto: RegisterDto) {
    if (await this.users.findByEmail(dto.email)) throw new ConflictException('Email already registered');
    const hash = await bcrypt.hash(dto.password, Number(this.config.get('BCRYPT_ROUNDS', 12)));
    const user = await this.users.create(dto.email, hash);
    await this.audit.write('auth.register', user.id, { email: user.email });
    return this.issueTokens(user);
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmail(dto.email);
    if (!user || !user.isActive || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Invalid credentials');
    await this.audit.write('auth.login', user.id);
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string) {
    let payload: JwtPayload;
    try { payload = await this.jwt.verifyAsync<JwtPayload>(refreshToken, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET') }); }
    catch { throw new UnauthorizedException('Invalid refresh token'); }
    if (payload.type !== 'refresh') throw new UnauthorizedException('Invalid token type');
    const key = `refresh:${payload.sub}:${payload.jti}`;
    const stored = await this.redis.client.get(key);
    if (!stored || !(await bcrypt.compare(refreshToken, stored))) throw new UnauthorizedException('Refresh token revoked');
    await this.redis.client.del(key);
    const user = await this.users.findById(payload.sub);
    return this.issueTokens(user);
  }

  async logout(refreshToken: string): Promise<{ success: true }> {
    try {
      const payload = await this.jwt.verifyAsync<JwtPayload>(refreshToken, { secret: this.config.getOrThrow('JWT_REFRESH_SECRET') });
      await this.redis.client.del(`refresh:${payload.sub}:${payload.jti}`);
      await this.audit.write('auth.logout', payload.sub);
    } catch { /* idempotent logout */ }
    return { success: true };
  }

  private async issueTokens(user: User) {
    const accessJti = randomUUID();
    const refreshJti = randomUUID();
    const base = { sub: user.id, email: user.email, roles: user.roles };
    const accessToken = await this.jwt.signAsync({ ...base, type:'access', jti:accessJti }, { secret:this.config.getOrThrow('JWT_ACCESS_SECRET'), expiresIn:this.config.get('JWT_ACCESS_TTL','15m') });
    const refreshToken = await this.jwt.signAsync({ ...base, type:'refresh', jti:refreshJti }, { secret:this.config.getOrThrow('JWT_REFRESH_SECRET'), expiresIn:this.config.get('JWT_REFRESH_TTL','7d') });
    await this.redis.client.set(`refresh:${user.id}:${refreshJti}`, await bcrypt.hash(refreshToken, 10), { EX: 7 * 24 * 60 * 60 });
    return { accessToken, refreshToken, tokenType:'Bearer' };
  }
}
