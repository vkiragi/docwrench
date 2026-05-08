'use server';

import { signIn } from '@/auth';
import { AuthError } from 'next-auth';

export async function loginAction(formData: FormData): Promise<{ error?: string }> {
  const email = String(formData.get('email') ?? '').trim();
  if (!email || !/.+@.+\..+/.test(email)) {
    return { error: 'Enter a valid email address.' };
  }
  try {
    await signIn('nodemailer', { email, redirectTo: '/' });
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: 'Could not send magic link. Try again.' };
    }
    // Re-throw NEXT_REDIRECT etc. so the framework handles them.
    throw err;
  }
  return {};
}
