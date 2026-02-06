import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export default async function NotFound() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token');

  if (token) {
    redirect('/board');
  }

  redirect('/login');
}