import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<{ user: User; tokens: Tokens }> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('User with this email already exists');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      email: dto.email,
      passwordHash,
      name: dto.name,
    });
    const tokens = await this.issueTokens(user);
    await this.usersService.setRefreshTokenHash(user.id, await bcrypt.hash(tokens.refreshToken, 10));
    return { user, tokens };
  }

  async login(dto: LoginDto): Promise<{ user: User; tokens: Tokens }> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const match = await bcrypt.compare(dto.password, user.passwordHash);
    if (!match) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const tokens = await this.issueTokens(user);
    await this.usersService.setRefreshTokenHash(user.id, await bcrypt.hash(tokens.refreshToken, 10));
    return { user, tokens };
  }

  async refresh(user: User, refreshToken: string): Promise<Tokens> {
    const isValid = await bcrypt.compare(refreshToken, user.refreshTokenHash || '');
    if (!isValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const tokens = await this.issueTokens(user);
    await this.usersService.setRefreshTokenHash(user.id, await bcrypt.hash(tokens.refreshToken, 10));
    return tokens;
  }

  async logout(userId: string): Promise<void> {
    await this.usersService.setRefreshTokenHash(userId, null);
  }

  async validateRefreshToken(userId: string, refreshToken: string): Promise<User | null> {
    const user = await this.usersService.findById(userId);
    if (!user?.refreshTokenHash) return null;
    const valid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
    return valid ? user : null;
  }

  private async issueTokens(user: User): Promise<Tokens> {
    const accessSecret = this.config.get<string>('JWT_ACCESS_SECRET', 'access-secret-change-me');
    const refreshSecret = this.config.get<string>('JWT_REFRESH_SECRET', 'refresh-secret-change-me');
    const accessExpires = this.config.get<string>('JWT_ACCESS_EXPIRES', '15m');
    const refreshExpires = this.config.get<string>('JWT_REFRESH_EXPIRES', '7d');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: user.id, email: user.email, type: 'access' },
        { secret: accessSecret, expiresIn: accessExpires },
      ),
      this.jwtService.signAsync(
        { sub: user.id, email: user.email, type: 'refresh' },
        { secret: refreshSecret, expiresIn: refreshExpires },
      ),
    ]);

    const expiresIn = this.parseExpiresToSeconds(accessExpires);
    return { accessToken, refreshToken, expiresIn };
  }

  private parseExpiresToSeconds(expires: string): number {
    const match = expires.match(/^(\d+)([smhd])$/);
    if (!match) return 900;
    const [, num, unit] = match;
    const n = parseInt(num!, 10);
    const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
    return n * (multipliers[unit] ?? 60);
  }
}
