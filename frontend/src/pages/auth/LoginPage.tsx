import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import api, { getApiErrorMessage } from '../../services/api';
import { DEMO_ACCOUNTS, DEMO_PASSWORD, isDemoMode, resetDemoData } from '../../services/mockBackend';
import type { LoginResponse } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../../components/ui/Card';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const signIn = async (loginEmail: string, loginPassword: string) => {
    setError('');
    setIsLoading(true);

    try {
      const response = await api.post<LoginResponse>('/auth/login', {
        email: loginEmail,
        password: loginPassword,
      });
      login(response.data.accessToken, response.data.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to sign in. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void signIn(email, password);
  };

  const handleDemoLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    void signIn(demoEmail, DEMO_PASSWORD);
  };

  const handleResetDemo = () => {
    resetDemoData();
    setEmail('');
    setPassword('');
    setError('');
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-primary">Freight Quote Platform</h1>
        <p className="mt-2 text-sm text-gray-500">
          Request freight quotes, compare offers and track shipments in one place.
        </p>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-center text-2xl font-bold">Sign in to your account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            {error && <div className="text-sm text-red-500">{error}</div>}
            <Button type="submit" className="w-full" isLoading={isLoading}>
              Sign In
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-sm text-gray-600">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-blue-600 hover:text-blue-500">
              Register here
            </Link>
          </p>
        </CardFooter>
      </Card>

      {isDemoMode && (
        <Card className="mt-6 w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-base">Demo mode</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600">
              No backend is required. Pick an example account to explore the app. Demo data is stored
              only in this browser.
            </p>
            <div className="grid gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <Button
                  key={account.role}
                  type="button"
                  variant="secondary"
                  className="justify-between"
                  onClick={() => handleDemoLogin(account.email)}
                  disabled={isLoading}
                >
                  <span>
                    {account.label} &middot; {account.name}
                  </span>
                  <span className="text-xs font-normal text-gray-500">{account.email}</span>
                </Button>
              ))}
            </div>
            <div className="flex items-center justify-between pt-1">
              <p className="text-xs text-gray-500">
                Password for all demo accounts: <code className="font-mono text-gray-700">{DEMO_PASSWORD}</code>
              </p>
              <button
                type="button"
                onClick={handleResetDemo}
                className="text-xs font-medium text-blue-600 hover:text-blue-500"
              >
                Reset demo data
              </button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
