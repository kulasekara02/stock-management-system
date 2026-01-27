import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { ITokenPayload, IAuthResponse } from '@stock-management/shared';

@Injectable()
export class AuthService {
  private refreshTokens: Map<string, { userId: string; expiresAt: Date }> = new Map();
  private resetTokens: Map<string, { userId: string; expiresAt: Date }> = new Map();

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateUser(username: string, password: string): Promise<unknown> {
    const user = await this.usersService.findByUsername(username);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is deactivated');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.usersService.updateLastLogin(user.id);

    return user;
  }

  async login(user: unknown): Promise<IAuthResponse> {
    const userData = user as {
      id: string;
      username: string;
      email: string;
      firstName: string;
      lastName: string;
      role: { id: string; name: string; permissions: { resource: string; action: string }[] } | null;
      warehouses: { warehouseId: string }[];
    };

    // Handle users without roles (default to empty permissions)
    const role = userData.role || { id: '', name: 'User', permissions: [] };

    const payload: Omit<ITokenPayload, 'iat' | 'exp'> = {
      sub: userData.id,
      username: userData.username,
      email: userData.email,
      roleId: role.id || '',
      roleName: role.name,
      permissions: role.permissions?.map(
        (p) => `${p.resource}:${p.action}`,
      ) || [],
      warehouseIds: userData.warehouses?.map((w) => w.warehouseId) || [],
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.generateRefreshToken(userData.id);

    return {
      accessToken,
      refreshToken,
      expiresIn: this.getExpiresIn(),
      user: {
        id: userData.id,
        username: userData.username,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        roleId: role.id || '',
        role: {
          id: role.id || '',
          name: role.name,
          permissions: role.permissions?.map((p) => ({
            id: `${p.resource}:${p.action}`,
            resource: p.resource,
            action: p.action as 'create' | 'read' | 'update' | 'delete' | 'approve' | 'export',
          })) || [],
          isSystem: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    };
  }

  async register(registerDto: RegisterDto): Promise<{ message: string }> {
    const existingUser = await this.usersService.findByUsername(registerDto.username);
    if (existingUser) {
      throw new ConflictException('Username already exists');
    }

    const existingEmail = await this.usersService.findByEmail(registerDto.email);
    if (existingEmail) {
      throw new ConflictException('Email already exists');
    }

    await this.usersService.create({
      username: registerDto.username,
      email: registerDto.email,
      password: registerDto.password,
      firstName: registerDto.firstName,
      lastName: registerDto.lastName,
      roleId: registerDto.roleId,
    });

    return { message: 'User registered successfully' };
  }

  async refreshToken(
    refreshToken: string,
  ): Promise<{ accessToken: string; refreshToken?: string; expiresIn: number }> {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    const tokenData = this.refreshTokens.get(refreshToken);

    if (!tokenData) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (tokenData.expiresAt < new Date()) {
      this.refreshTokens.delete(refreshToken);
      throw new UnauthorizedException('Refresh token has expired');
    }

    const user = await this.usersService.findById(tokenData.userId);

    if (!user || !user.isActive) {
      this.refreshTokens.delete(refreshToken);
      throw new UnauthorizedException('User not found or deactivated');
    }

    // Rotate refresh token
    this.refreshTokens.delete(refreshToken);
    const newRefreshToken = await this.generateRefreshToken(user.id);

    const payload: Omit<ITokenPayload, 'iat' | 'exp'> = {
      sub: user.id,
      username: user.username,
      email: user.email,
      roleId: user.role.id,
      roleName: user.role.name,
      permissions: user.role.permissions.map((p) => `${p.resource}:${p.action}`),
      warehouseIds: user.warehouses?.map((w) => w.warehouseId) || [],
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn: this.getExpiresIn(),
    };
  }

  async logout(refreshToken: string): Promise<void> {
    this.refreshTokens.delete(refreshToken);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    await this.usersService.updatePassword(userId, newPassword);

    // Invalidate all refresh tokens for this user
    for (const [token, data] of this.refreshTokens.entries()) {
      if (data.userId === userId) {
        this.refreshTokens.delete(token);
      }
    }
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await this.usersService.findByEmail(email);

    // Don't reveal if email exists or not for security
    if (!user) {
      return;
    }

    // Generate reset token
    const resetToken = uuidv4();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour expiry

    this.resetTokens.set(resetToken, { userId: user.id, expiresAt });

    // In production, this would send an email with the reset link
    // For now, we'll just log it
    console.log(`Password reset token for ${email}: ${resetToken}`);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const tokenData = this.resetTokens.get(token);

    if (!tokenData) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    if (tokenData.expiresAt < new Date()) {
      this.resetTokens.delete(token);
      throw new BadRequestException('Reset token has expired');
    }

    const user = await this.usersService.findById(tokenData.userId);

    if (!user) {
      throw new BadRequestException('User not found');
    }

    await this.usersService.updatePassword(user.id, newPassword);

    // Remove the used token
    this.resetTokens.delete(token);

    // Invalidate all refresh tokens for this user
    for (const [refreshToken, data] of this.refreshTokens.entries()) {
      if (data.userId === user.id) {
        this.refreshTokens.delete(refreshToken);
      }
    }
  }

  private async generateRefreshToken(userId: string): Promise<string> {
    const refreshToken = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    this.refreshTokens.set(refreshToken, { userId, expiresAt });

    return refreshToken;
  }

  private getExpiresIn(): number {
    const expiration = this.configService.get<string>('jwt.accessExpiration', '15m');
    const match = expiration.match(/^(\d+)([smhd])$/);

    if (!match) return 900; // Default 15 minutes

    const value = parseInt(match[1], 10);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 3600;
      case 'd':
        return value * 86400;
      default:
        return 900;
    }
  }
}
