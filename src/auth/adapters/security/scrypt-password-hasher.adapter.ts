import { Injectable } from '@nestjs/common';
import { hashScrypt, verifyScrypt } from '../../../common/security/scrypt';
import type { PasswordHasher } from '../../ports/password-hasher.port';

@Injectable()
export class ScryptPasswordHasher implements PasswordHasher {
  hash(value: string): Promise<string> {
    return hashScrypt(value);
  }

  verify(value: string, hash: string): Promise<boolean> {
    return verifyScrypt(value, hash);
  }
}
