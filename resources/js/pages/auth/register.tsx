
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import MythosLayout from '@/layouts/mythos-layout';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        form.post('/register');
    };

    return (
        <MythosLayout>
            <Head title="Register | Mythos" />

            <div className="flex min-h-[70vh] items-center justify-center">
                <div className="w-full max-w-md rounded-xl border border-archive-bronze bg-archive-panel p-6 shadow-xl sm:p-8">

                    {/* Heading */}
                    <div className="mb-8 text-center">
                        <h1 className="font-serif-display text-4xl text-archive-gold">
                            Join the Archive
                        </h1>

                        <p className="mt-3 text-sm text-archive-parchment/70">
                            Create your account and begin exploring
                            the world of mythology.
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-5">

                        {/* Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="mb-2 block text-sm font-medium text-archive-parchment"
                            >
                                Full Name
                            </label>

                            <input
                                id="name"
                                type="text"
                                value={form.data.name}
                                onChange={(e) =>
                                    form.setData('name', e.target.value)
                                }
                                placeholder="Enter your full name"
                                autoComplete="name"
                                required
                                className="w-full rounded-lg border border-archive-bronze bg-archive-night px-4 py-3 text-archive-parchment outline-none transition focus:border-archive-gold"
                            />

                            {form.errors.name && (
                                <p className="mt-2 text-sm text-red-400">
                                    {form.errors.name}
                                </p>
                            )}
                        </div>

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
                                    placeholder="Create a password"
                                    autoComplete="new-password"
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

                        {/* Confirm Password */}
                        <div>
                            <label
                                htmlFor="password_confirmation"
                                className="mb-2 block text-sm font-medium text-archive-parchment"
                            >
                                Confirm Password
                            </label>

                            <div className="relative">
                                <input
                                    id="password_confirmation"
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    value={form.data.password_confirmation}
                                    onChange={(e) =>
                                        form.setData(
                                            'password_confirmation',
                                            e.target.value
                                        )
                                    }
                                    placeholder="Confirm your password"
                                    autoComplete="new-password"
                                    required
                                    className="w-full rounded-lg border border-archive-bronze bg-archive-night px-4 py-3 pr-20 text-archive-parchment outline-none transition focus:border-archive-gold"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-archive-gold hover:text-archive-parchment"
                                >
                                    {showConfirmPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>

                            {form.errors.password_confirmation && (
                                <p className="mt-2 text-sm text-red-400">
                                    {form.errors.password_confirmation}
                                </p>
                            )}
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-lg border border-archive-bronze bg-archive-gold px-4 py-3 font-semibold text-archive-night transition hover:bg-archive-parchment disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {form.processing
                                ? 'Creating Account...'
                                : 'Create Account'}
                        </button>
                    </form>

                    {/* Login Link */}
                    <div className="mt-6 border-t border-archive-bronze pt-6 text-center">
                        <p className="text-sm text-archive-parchment/70">
                            Already have an account?
                        </p>

                        <Link
                            href="/login"
                            className="mt-2 inline-block font-semibold text-archive-gold hover:text-archive-parchment"
                        >
                            Login to Your Account
                        </Link>
                    </div>
                </div>
            </div>
        </MythosLayout>
    );
}
