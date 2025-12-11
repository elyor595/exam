import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Auth } from '../entities/auth.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Auth)
    private authRepo: Repository<Auth>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.authRepo.findOne({ where: { email: dto.email } });

    if (exists) {
      throw new BadRequestException('Email already used');
    }

    const hashed = await bcrypt.hash(dto.password, 10);

    const user = this.authRepo.create({
      username: dto.username,
      email: dto.email,
      password: hashed,
    });

    await this.authRepo.save(user);

    return { message: 'User registered successfully' };
  }

async login(dto: LoginDto) {
  const user = await this.authRepo.findOne({
    where: { email: dto.email },
  });

  if (!user) {
    throw new BadRequestException('User not found');
  }

  const isMatch = await bcrypt.compare(dto.password, user.password);

  if (!isMatch) {
    throw new BadRequestException('Incorrect password');
  }

  const payload = {
    id: user.id,
    email: user.email,
    username: user.username,
  };

  const token = await this.jwtService.signAsync(payload);

  return {
    message: 'Login successful',
    token,
  };
}
}