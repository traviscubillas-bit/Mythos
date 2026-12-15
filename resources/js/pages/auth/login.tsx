
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import MythosLayout from '@/layouts/mythos-layout';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        form.post('/login');
    };

    return (
        <MythosLayout>
            <Head title="Login | Mythos" />

            <div className="flex min-h-[70vh] items-center justify-center">
                <div className="w-full max-w-md rounded-xl border border-archive-bronze bg-archive-panel p-6 shadow-xl sm:p-8">

                    {/* Heading */}
                    <div className="mb-8 text-center">s
                        <h1 className="font-serif-display text-4xl text-archive-gold">
                            Welcome Back
                        </h1>

                        <p className="mt-3 text-sm text-archive-parchment/70">
                            Enter the archive and continue your journey
                            through mythology.
                        </p>
                    </div>

                    {/* Login Form */}
                    <form onSubmit={submit} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium text-archive-parchment"
                            >
                                Email Address
                            </label>

                            <input
                                id="email"
                                type="email"
                                value={form.data.email}
                                onChange={(e) =>
                                    form.setData('email', e.target.value)
                                }
                                placeholder="Enter your email"
                                autoComplete="email"
                                required
                                className="w-full rounded-lg border border-archive-bronze bg-archive-night px-4 py-3 text-archive-parchment outline-none transition focus:border-archive-gold"
                            />

                            {form.errors.email && (
                                <p className="mt-2 text-sm text-red-400">
                                    {form.errors.email}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium text-archive-parchment"
                            >
                                Password
                            </label>

                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={form.data.password}
                                    onChange={(e) =>
                                        form.setData('password', e.target.value)
                                    }
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full rounded-lg border border-archive-bronze bg-archive-night px-4 py-3 pr-20 text-archive-parchment outline-none transition focus:border-archive-gold"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-archive-gold hover:text-archive-parchment"
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>

                            {form.errors.password && (
                                <p className="mt-2 text-sm text-red-400">
                                    {form.errors.password}
                                </p>
                            )}
                        </div>

                        {/* Remember Me */}
                        <div className="flex items-center gap-2">
                            <input
                                id="remember"
                                type="checkbox"
                                checked={form.data.remember}
                                onChange={(e) =>
                                    form.setData('remember', e.target.checked)
                                }
                                className="h-4 w-4 accent-archive-gold"
                            />

                            <label
                                htmlFor="remember"
                                className="text-sm text-archive-parchment/80"
                            >
                                Remember Me
                            </label>
                        </div>

                        {/* General Error */}
                        {form.errors.email && (
                            <p className="text-sm text-red-400">
                                Please check your login credentials.
                            </p>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-lg border border-archive-bronze bg-archive-gold px-4 py-3 font-semibold text-archive-night transition hover:bg-archive-parchment disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {form.processing ? 'Entering Archive...' : 'Login'}
                        </button>
                    </form>

                    {/* Registration Link */}
                    <div className="mt-6 border-t border-archive-bronze pt-6 text-center">
                        <p className="text-sm text-archive-parchment/70">
                            Don't have an account?
                        </p>

                        <Link
                            href="/register"
                            className="mt-2 inline-block font-semibold text-archive-gold hover:text-archive-parchment"
                        >
                            Create an Account
                        </Link>
                    </div>
                </div>
            </div>
        </MythosLayout>
    );
}
