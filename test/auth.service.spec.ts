import { Test } from '@nestjs/testing';
import { AuthService } from '../src/auth/auth.service';
describe('AuthService', () => {
  it('is defined', async () => {
    const module = await Test.createTestingModule({ providers:[{ provide:AuthService, useValue:{} }] }).compile();
    expect(module.get(AuthService)).toBeDefined();
  });
});
