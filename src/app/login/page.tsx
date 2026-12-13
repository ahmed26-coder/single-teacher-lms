import { Auth } from '@/components/auth';
export const metadata = { title: 'تسجيل الدخول | Sign in' };
export default function Login() {
  return <Auth mode="login" />;
}
