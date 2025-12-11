import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../auth/auth.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Auth } from '../entities/auth.entity';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { BadRequestException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let authRepo: any;
  let jwtService: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(Auth),
          useValue: {
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    authRepo = module.get(getRepositoryToken(Auth));
    jwtService = module.get<JwtService>(JwtService);
  });

  describe('register', () => {
    it('should register a new user', async () => {
      authRepo.findOne.mockResolvedValue(null);
      authRepo.create.mockImplementation(dto => dto);
      authRepo.save.mockResolvedValue(true);

      const dto = { username: 'test', email: 'test@mail.com', password: '123456' };
      const result = await service.register(dto);

      expect(authRepo.findOne).toHaveBeenCalledWith({ where: { email: dto.email } });
      expect(authRepo.create).toHaveBeenCalled();
      expect(authRepo.save).toHaveBeenCalled();
      expect(result).toEqual({ message: 'User registered successfully' });
    });

    it('should throw error if email exists', async () => {
      authRepo.findOne.mockResolvedValue({ id: 1, email: 'test@mail.com' });
      const dto = { username: 'test', email: 'test@mail.com', password: '123456' };

      await expect(service.register(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('login', () => {
    it('should login a user and return token', async () => {
      const dto = { email: 'test@mail.com', password: '123456' };
      const hashedPassword = await bcrypt.hash(dto.password, 10);

      authRepo.findOne.mockResolvedValue({
        id: 1,
        email: dto.email,
        username: 'test',
        password: hashedPassword,
      });
      jwtService.signAsync.mockResolvedValue('mockToken');

      const result = await service.login(dto);

      expect(authRepo.findOne).toHaveBeenCalledWith({ where: { email: dto.email } });
      expect(result).toEqual({
        message: 'Login successful',
        token: 'mockToken',
      });
    });

    it('should throw error if user not found', async () => {
      authRepo.findOne.mockResolvedValue(null);
      const dto = { email: 'notfound@mail.com', password: '123456' };

      await expect(service.login(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw error if password is incorrect', async () => {
      const dto = { email: 'test@mail.com', password: 'wrongpass' };
      const hashedPassword = await bcrypt.hash('123456', 10);

      authRepo.findOne.mockResolvedValue({
        id: 1,
        email: dto.email,
        username: 'test',
        password: hashedPassword,
      });

      await expect(service.login(dto)).rejects.toThrow(BadRequestException);
    });
  });
});