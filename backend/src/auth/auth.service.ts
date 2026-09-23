import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(private readonly prisma: PrismaService) {}

    async register(dto:RegisterDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: {
                email: dto.email.toLowerCase(),
            },
        });

        if (existingUser) {
            throw new ConflictException('User already exists');
        }

        const passwordHash = await bcrypt.hash(dto.password, 12);

        const user = await this.prisma.user.create({
            data: {
                email: dto.email.toLowerCase(),
                password: passwordHash,
                firstName: dto.firstName,
                lastName: dto.lastName,
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
                createdAt: true,
            },
        });

        return user;
    }


    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: {
                email: dto.email.toLowerCase(),
            },
        });

        if(!user) {
            throw new UnauthorizedException('Invalid email or password');
        }
        
        const passwordValid = await bcrypt.compare(dto.password, user.password);

        if(!passwordValid) {
            throw new UnauthorizedException('Invalid email or password');
        }
        

        return {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
        };
    }
}
