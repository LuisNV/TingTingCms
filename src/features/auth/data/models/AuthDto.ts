import { z } from 'zod';

export const UserDtoSchema = z.object({
  id: z.string(),
  full_name: z.string(),
  email: z.string(),
  roles: z.array(z.string()).optional(),
});

export const LoginResponseDtoSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string().optional(),
  user: UserDtoSchema,
});

export type UserDto = z.infer<typeof UserDtoSchema>;
export type LoginResponseDto = z.infer<typeof LoginResponseDtoSchema>;
