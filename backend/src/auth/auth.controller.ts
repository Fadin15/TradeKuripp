import { Controller, Post,  Body, UseGuards, Get, Req} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}       

    @Post('register')
    async register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }    
    
    @Post('login')
    async login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }   


    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard)
    @Get('me')
    getMe(@Req() req: any) {
        return req.user;
    }
 }    
