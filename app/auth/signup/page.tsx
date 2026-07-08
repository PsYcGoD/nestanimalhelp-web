'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signUp, signInWithGoogle } from '@/lib/supabase/auth';

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedAgreement, setAcceptedAgreement] = useState<'yes' | 'no' | ''>('');
  const [newsletterOptIn, setNewsletterOptIn] = useState<'yes' | 'no' | ''>('');
  const [showAgreementModal, setShowAgreementModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validation
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    if (acceptedAgreement !== 'yes') {
      setError('Please read and accept the User Agreement before creating an account.');
      setLoading(false);
      return;
    }

    if (!newsletterOptIn) {
      setError('Please choose Yes or No for newsletter updates.');
      setLoading(false);
      return;
    }

    const { error: signUpError } = await signUp(email, password, fullName, {
      acceptedUserAgreement: true,
      newsletterOptIn: newsletterOptIn === 'yes',
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);

    // Redirect to login after 2 seconds
    setTimeout(() => {
      router.push('/auth/login');
    }, 2000);
  }

  async function handleGoogleSignUp() {
    setLoading(true);
    setError(null);

    if (acceptedAgreement !== 'yes') {
      setError('Please read and accept the User Agreement before signing up with Google.');
      setLoading(false);
      return;
    }

    if (!newsletterOptIn) {
      setError('Please choose Yes or No for newsletter updates.');
      setLoading(false);
      return;
    }

    window.localStorage.setItem('nest:signupConsent', JSON.stringify({
      acceptedUserAgreement: true,
      newsletterOptIn: newsletterOptIn === 'yes',
    }));

    const { error: googleError } = await signInWithGoogle();

    if (googleError) {
      setError(googleError.message);
      setLoading(false);
    }
    // OAuth will redirect automatically
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Created!</h2>
          <p className="text-gray-600 mb-4">
            Please check your email to verify your account.
          </p>
          <p className="text-sm text-gray-500">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-600">Join NEST Animal Help</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {/* Sign Up Form */}
        <form onSubmit={handleSignUp} className="space-y-5">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
              Full Name
            </label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Your full name"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="••••••••"
              minLength={8}
            />
            <p className="mt-1 text-xs text-gray-500">Minimum 8 characters</p>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>

          <fieldset className="rounded-lg border border-gray-200 p-4">
            <legend className="px-1 text-sm font-semibold text-gray-800">User Agreement</legend>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              Please read the User Agreement before creating an account.
              <Link href="/terms" className="ml-1 font-semibold text-green-700 hover:underline">Open full terms</Link>
            </p>
            <div className="mt-3 flex gap-4">
              {(['yes', 'no'] as const).map((value) => (
                <label key={value} className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <input
                    type="radio"
                    name="acceptedAgreement"
                    value={value}
                    checked={acceptedAgreement === value}
                    onChange={() => {
                      setAcceptedAgreement(value);
                      if (value === 'yes') setShowAgreementModal(true);
                    }}
                  />
                  {value === 'yes' ? 'Yes, I have read it' : 'No'}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="rounded-lg border border-gray-200 p-4">
            <legend className="px-1 text-sm font-semibold text-gray-800">Newsletter updates</legend>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              Receive emails about volunteer needs, events, rescue updates, and important NEST notices.
            </p>
            <div className="mt-3 flex gap-4">
              {(['yes', 'no'] as const).map((value) => (
                <label key={value} className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <input
                    type="radio"
                    name="newsletterOptIn"
                    value={value}
                    checked={newsletterOptIn === value}
                    onChange={() => setNewsletterOptIn(value)}
                  />
                  {value === 'yes' ? 'Yes, email me' : 'No'}
                </label>
              ))}
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 focus:ring-4 focus:ring-green-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">Or sign up with</span>
          </div>
        </div>

        {/* Google Sign Up */}
        <button
          onClick={handleGoogleSignUp}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 focus:ring-4 focus:ring-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Sign up with Google
        </button>

        {/* Terms */}
        <p className="mt-6 text-xs text-center text-gray-500">
          By creating an account, you agree to our{' '}
          <Link href="/terms" className="text-green-600 hover:text-green-700">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-green-600 hover:text-green-700">
            Privacy Policy
          </Link>
        </p>

        {/* Login Link */}
        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-green-600 hover:text-green-700 font-semibold">
            Sign in
          </Link>
        </p>

        {/* Back to Home */}
        <Link href="/" className="mt-4 block text-center text-sm text-gray-500 hover:text-gray-700">
          ← Back to Home
        </Link>
      </div>

      {showAgreementModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setShowAgreementModal(false)}
        >
          <section
            className="max-h-[82vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-green-700">User Agreement</p>
                <h2 className="mt-1 text-2xl font-black text-gray-950">NEST account rules</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAgreementModal(false)}
                className="rounded-full border px-3 py-1 text-lg font-black text-gray-700 hover:bg-gray-50"
                aria-label="Close user agreement"
              >
                X
              </button>
            </div>
            <div className="mt-5 space-y-4 text-sm leading-7 text-gray-700">
              <p>You agree to use NEST Animal Help only for lawful animal welfare, rescue, education, event, or community support purposes.</p>
              <p>You will not submit false reports, impersonate an organisation, harass responders, misuse contact numbers, upload unsafe content, or endanger people or animals.</p>
              <p>Emergency routing is informational and depends on local responders, clinics, NGOs, volunteers, and authorities. Always use judgment in urgent situations.</p>
              <p>Approved public content may be reviewed, edited, rejected, removed, or displayed publicly for safety and reliability.</p>
              <p>
                Full document:
                <Link href="/terms" className="ml-1 font-bold text-green-700 hover:underline">Terms and Conditions</Link>
                {' '}and{' '}
                <Link href="/privacy" className="font-bold text-green-700 hover:underline">Privacy Policy</Link>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAgreementModal(false)}
              className="mt-6 w-full rounded-lg bg-green-700 px-4 py-3 font-bold text-white hover:bg-green-800"
            >
              I understand
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
