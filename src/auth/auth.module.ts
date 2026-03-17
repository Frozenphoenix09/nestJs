import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './api/auth.controller';
import { AuthService } from './application/auth.service';
import { JwtTokenService } from './adapters/jwt/jwt-token-service.adapter';
import { GoogleStrategy } from './adapters/passport/strategies/google.strategy';
import { JwtStrategy } from './adapters/passport/strategies/jwt.strategy';
import { LocalStrategy } from './adapters/passport/strategies/local.strategy';
import { ScryptPasswordHasher } from './adapters/security/scrypt-password-hasher.adapter';
import { TypeOrmUsersRepository } from './adapters/typeorm/typeorm-users.repository';
import { User } from './adapters/typeorm/user.entity';
import { PASSWORD_HASHER } from './ports/password-hasher.port';
import { TOKEN_SERVICE } from './ports/token-service.port';
import { USERS_REPOSITORY } from './ports/users.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule,
    JwtModule.register({}),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    GoogleStrategy,
    TypeOrmUsersRepository,
    { provide: PASSWORD_HASHER, useClass: ScryptPasswordHasher },
    { provide: TOKEN_SERVICE, useClass: JwtTokenService },
    { provide: USERS_REPOSITORY, useExisting: TypeOrmUsersRepository },
  ],
  exports: [AuthService],
})
export class AuthModule {}
