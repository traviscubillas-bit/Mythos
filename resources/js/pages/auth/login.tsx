import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import CompassEmblem from '@/components/mythos/compass-emblem';
import MythosLayout from '@/layouts/mythos-layout';
import { playLoginArrival } from '@/lib/login-transition';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);

    // Coming from the homepage doorframe zoom: zoom the emblem back out.
    useEffect(() => {
        playLoginArrival();
    }, []);

    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        form.post('/login');
    };

    const inputClass =
        'w-full border border-archive-bronze bg-archive-panel px-4 py-3 text-archive-parchment outline-none transition placeholder:text-archive-parchment/40 focus:border-archive-gold';

    return (
        <MythosLayout>
            <Head title="Login | Mythos" />

            {/* Full-width split screen (breaks out of the layout's centered container) */}
            <div className="relative left-1/2 -my-8 grid min-h-[calc(100vh-5rem)] w-screen -translate-x-1/2 lg:grid-cols-2">
                {/* Left panel: emblem + tagline */}
                <div className="hidden flex-col items-center justify-center bg-archive-login px-8 py-16 lg:flex">
                    <CompassEmblem className="login-arrive w-full max-w-[320px]" />

                    <p className="mt-8 max-w-xs text-center font-serif-display text-3xl leading-snug text-archive-parchment italic">
                        The archive remembers what you saved.
                    </p>
                </div>

                {/* Right panel: form */}
                <div className="login-form flex items-center border-archive-bronze/40 bg-archive-night px-6 py-16 sm:px-12 lg:border-l lg:px-20">
                    <div className="w-full max-w-md">
                        <h1 className="heading-caps text-5xl text-archive-gold">
                            Welcome back
                        </h1>

                        <p className="mt-4 text-sm text-archive-parchment/80">
                            Log in to open your collection and notes.
                        </p>

                        <form onSubmit={submit} className="mt-8 space-y-5">
                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-semibold text-archive-parchment"
                                >
                                    Email address
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData('email', e.target.value)
                                    }
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                    className={inputClass}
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
                                    className="mb-2 block text-sm font-semibold text-archive-parchment"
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
                                        placeholder="Your password"
                                        autoComplete="current-password"
                                        required
                                        className={`${inputClass} pr-20`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="absolute top-1/2 right-4 -translate-y-1/2 text-xs text-archive-gold hover:text-archive-parchment"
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

                            {/* Remember me */}
                            <div className="flex items-center gap-3 pt-1">
                                <input
                                    id="remember"
                                    type="checkbox"
                                    checked={form.data.remember}
                                    onChange={(e) =>
                                        form.setData(
                                            'remember',
                                            e.target.checked,
                                        )
                                    }
                                    className="h-4 w-4 accent-archive-gold"
                                />

                                <label
                                    htmlFor="remember"
                                    className="text-sm text-archive-parchment/90"
                                >
                                    Remember me
                                </label>
                            </div>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="w-full bg-archive-gold px-4 py-4 text-sm font-semibold text-archive-night transition hover:bg-archive-parchment disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {form.processing
                                    ? 'Entering archive...'
                                    : 'Log in'}
                            </button>
                        </form>

                        {/* Register link */}
                        <div className="mt-6 border-t border-archive-bronze/40 pt-6 text-sm text-archive-parchment/80">
                            New to Mythos?{' '}
                            <Link
                                href="/register"
                                className="font-semibold text-archive-gold hover:text-archive-parchment"
                            >
                                Create an account
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </MythosLayout>
    );
}
