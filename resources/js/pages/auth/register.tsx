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

            <div className="flex min-h-[75vh] items-center justify-center py-10">
                <div className="w-full max-w-lg overflow-hidden rounded-xl border border-archive-bronze/60 bg-archive-panel shadow-2xl">
                    {/* Decorative Header */}
                    <div className="border-b border-archive-bronze/50 bg-archive-night px-6 py-8 text-center sm:px-10">
                        <p className="font-sans text-xs font-semibold tracking-[0.35em] text-archive-bronze uppercase">
                            The Mythos Archive
                        </p>

                        <h1 className="mt-4 font-serif-display text-3xl font-semibold tracking-wide text-archive-gold sm:text-4xl">
                            Join the Archive
                        </h1>

                        <p className="mx-auto mt-3 max-w-sm font-sans text-sm leading-6 text-archive-parchment/70">
                            Create your account and begin exploring the world of
                            mythology.
                        </p>

                        <div className="mx-auto mt-6 h-px w-20 bg-archive-gold/60" />
                    </div>

                    {/* Registration Form */}
                    <div className="p-6 sm:p-10">
                        <form onSubmit={submit} className="space-y-5">
                            {/* Full Name */}
                            <div>
                                <label
                                    htmlFor="name"
                                    className="mb-2 block font-sans text-sm font-medium text-archive-parchment"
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
                                    className="w-full rounded-md border border-archive-bronze/70 bg-archive-night px-4 py-3 text-sm text-archive-parchment transition outline-none placeholder:text-archive-parchment/30 focus:border-archive-gold focus:ring-1 focus:ring-archive-gold/30"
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
                                    className="mb-2 block font-sans text-sm font-medium text-archive-parchment"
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
                                    className="w-full rounded-md border border-archive-bronze/70 bg-archive-night px-4 py-3 text-sm text-archive-parchment transition outline-none placeholder:text-archive-parchment/30 focus:border-archive-gold focus:ring-1 focus:ring-archive-gold/30"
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
                                    className="mb-2 block font-sans text-sm font-medium text-archive-parchment"
                                >
                                    Password
                                </label>

                                <div className="relative">
                                    <input
                                        id="password"
                                        type={
                                            showPassword ? 'text' : 'password'
                                        }
                                        value={form.data.password}
                                        onChange={(e) =>
                                            form.setData(
                                                'password',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Create a password"
                                        autoComplete="new-password"
                                        required
                                        className="w-full rounded-md border border-archive-bronze/70 bg-archive-night px-4 py-3 pr-20 text-sm text-archive-parchment transition outline-none placeholder:text-archive-parchment/30 focus:border-archive-gold focus:ring-1 focus:ring-archive-gold/30"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="absolute top-1/2 right-4 -translate-y-1/2 font-sans text-xs font-medium text-archive-gold transition hover:text-archive-parchment"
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
                                    className="mb-2 block font-sans text-sm font-medium text-archive-parchment"
                                >
                                    Confirm Password
                                </label>

                                <div className="relative">
                                    <input
                                        id="password_confirmation"
                                        type={
                                            showConfirmPassword
                                                ? 'text'
                                                : 'password'
                                        }
                                        value={form.data.password_confirmation}
                                        onChange={(e) =>
                                            form.setData(
                                                'password_confirmation',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Confirm your password"
                                        autoComplete="new-password"
                                        required
                                        className="w-full rounded-md border border-archive-bronze/70 bg-archive-night px-4 py-3 pr-20 text-sm text-archive-parchment transition outline-none placeholder:text-archive-parchment/30 focus:border-archive-gold focus:ring-1 focus:ring-archive-gold/30"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                !showConfirmPassword,
                                            )
                                        }
                                        className="absolute top-1/2 right-4 -translate-y-1/2 font-sans text-xs font-medium text-archive-gold transition hover:text-archive-parchment"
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
                                className="mt-3 w-full rounded-md border border-archive-gold bg-archive-gold px-4 py-3 font-sans text-sm font-semibold tracking-wide text-archive-night transition duration-200 hover:border-archive-parchment hover:bg-archive-parchment disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {form.processing
                                    ? 'Creating Account...'
                                    : 'Create Your Account'}
                            </button>
                        </form>

                        {/* Login Link */}
                        <div className="mt-8 border-t border-archive-bronze/40 pt-6 text-center">
                            <p className="font-sans text-sm text-archive-parchment/60">
                                Already have an account?
                            </p>

                            <Link
                                href="/login"
                                className="mt-2 inline-block font-sans text-sm font-semibold text-archive-gold transition hover:text-archive-parchment"
                            >
                                Login to Your Account →
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </MythosLayout>
    );
}
