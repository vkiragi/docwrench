// Single-user mode: the auth proxy is disabled.
// The matcher is empty, so this file never runs on any request.
//
// To re-enable Auth.js gating, restore the lines below:
//
// export { auth as proxy } from '@/auth';
// export const config = {
//   matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
// };

import { NextResponse } from 'next/server';

export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
