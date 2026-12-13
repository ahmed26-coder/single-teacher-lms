import { Auth } from '@/components/auth';
export const metadata = { title: 'إنشاء حساب | Sign up' };
export default function Register() {
  return <Auth mode="register" />;
}
