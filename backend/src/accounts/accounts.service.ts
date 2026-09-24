import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@Injectable()
export class AccountsService {
    constructor(private readonly prisma: PrismaService) {}

    async create(userId: string, dto: CreateAccountDto) {
        return this.prisma.tradingAccount.create({
            data: {
                userId,
                name: dto.name,
                accountType: dto.accountType,
                currency: dto.currency ?? 'USD',
                initialBalance: dto.initialBalance,
                accountSize: dto.accountSize ?? null,
                propFirmId: dto.propFirmId ?? null,
            },
        });
    }
    
    async findAll(userId: string) {
        return this.prisma.tradingAccount.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }


    async findOne(userId: string, id: string) {
        const account = await this.prisma.tradingAccount.findFirst({
            where: { id, userId },
        });
        if (!account) {
            throw new NotFoundException('Trading account not found');
        }
        return account;
    }

    async update(
        userId: string,
        id: string,
        dto: UpdateAccountDto,
    ) {
        const account = await this.prisma.tradingAccount.findFirst({
            where: { id, userId },
        });
        if (!account) {
            throw new NotFoundException('Trading account not found');
        }

        return this.prisma.tradingAccount.update({
            where: { id: account.id },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.accountType !== undefined && { accountType: dto.accountType }),
                ...(dto.currency !== undefined && { currency: dto.currency }),
                ...(dto.accountSize !== undefined && { accountSize: dto.accountSize }),
            }
        });
    }

    async remove(userId: string, id: string){
        const account = await this.prisma.tradingAccount.findFirst({
            where: { id, userId },
        });
        if (!account) {
            throw new NotFoundException('Trading account not found');
        }
        await this.prisma.tradingAccount.delete({
            where: { id: account.id },
        });
        return{ message: 'Trading account deleted successfully' };

    }
}