'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
    AlertCircle,
    Car,
    CheckCircle2,
    Compass,
    Headphones,
    Hotel,
    Loader2,
    MapPin,
    Phone,
    Send,
    ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const SERVICE_OPTIONS = [
    { id: 'Rental Vehicle', label: 'Rental Vehicle (Car / Bike)', icon: Car },
    { id: 'Hotel / Stay Help', label: 'Hotel / Stay Help', icon: Hotel },
    { id: 'Local Guide / Trek', label: 'Local Guide / Trek', icon: Compass },
    { id: 'Sightseeing / Taxi', label: 'Sightseeing / Taxi', icon: MapPin },
    { id: 'General Help', label: 'Any Other Help', icon: Headphones },
];

export default function BhaderwahServiceForm() {
    const { user, openAuthModal } = useAuth();
    const isProvider = Boolean(user && user.role !== 'user');

    const [selectedService, setSelectedService] = useState(SERVICE_OPTIONS[0].id);
    const [phone, setPhone] = useState('');
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [submittedTicket, setSubmittedTicket] = useState(null);

    const handleServicePick = (serviceId) => {
        setSelectedService(serviceId);
        setError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');

        if (!user) {
            openAuthModal({ closable: true, tab: 'user', hideTabs: true });
            return;
        }

        if (isProvider) {
            setError('Please sign in with a traveler account to submit a Bhaderwah help or service request.');
            return;
        }

        const cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length !== 10) {
            setError('Please enter a valid 10-digit Indian mobile number so our team can reach you.');
            return;
        }

        const cleanMessage = message.trim();
        if (cleanMessage.length < 8) {
            setError('Please share a few details about the help or service you need.');
            return;
        }

        setSubmitting(true);
        try {
            const topic = subject.trim() || selectedService;
            const formattedSubject = `[Bhaderwah Service] ${topic}`;
            const formattedMessage = [
                `Location: Bhaderwah`,
                `Service Type: ${selectedService}`,
                `Contact Phone: +91 ${cleanPhone}`,
                '',
                cleanMessage,
            ].join('\n');

            const res = await fetch('/api/user/support', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'message',
                    phone: cleanPhone,
                    subject: formattedSubject,
                    message: formattedMessage,
                }),
            });

            const data = await res.json();
            if (!res.ok || !data.success) {
                if (res.status === 401) {
                    openAuthModal({ closable: true, tab: 'user', hideTabs: true });
                    return;
                }
                setError(data.message || 'Could not submit your request. Please try again.');
                return;
            }

            setSubmittedTicket(data.query || { subject: formattedSubject });
            setPhone('');
            setSubject('');
            setMessage('');
        } catch {
            setError('Network error. Please check your connection and try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section id="bhaderwah-help" className="scroll-mt-24 px-4 pb-20 pt-10 sm:px-6 lg:px-8 lg:pb-24">
            <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[#17372f]/10 bg-white shadow-[0_24px_70px_-40px_rgba(23,55,47,0.45)]">
                <div className="grid lg:grid-cols-[0.88fr_1.12fr]">
                    {/* Left info column */}
                    <div className="relative overflow-hidden bg-[#17372f] p-7 text-white sm:p-10 lg:p-12">
                        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#d9bd86]/15 blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-emerald-400/10 blur-3xl" />

                        <div className="relative">
                            <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#d9bd86]">
                                <Headphones className="h-4 w-4" /> On-ground assistance
                            </p>
                            <h2 className="font-serif text-3xl leading-[1.06] tracking-[-0.03em] sm:text-4xl lg:text-5xl">
                                Need help or a service in Bhaderwah?
                            </h2>
                            <p className="mt-4 text-sm leading-6 text-white/75 sm:text-base">
                                Already in Bhaderwah or planning your visit? Write to us for rental cars or bikes,
                                local sightseeing cabs, hotel assistance, trekking guides, or any travel help. Our team
                                will get back to you promptly.
                            </p>

                            <ul className="mt-8 space-y-3.5 text-sm text-white/85">
                                {[
                                    [Car, 'Self-drive & chauffeur rental vehicles'],
                                    [Compass, 'Local guides for meadows, lakes & treks'],
                                    [Hotel, 'Stay guidance & local recommendations'],
                                    [ShieldCheck, 'Direct support from the Bagspackgo team'],
                                ].map(([Icon, text]) => (
                                    <li key={text} className="flex items-center gap-3">
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#d9bd86]">
                                            <Icon className="h-4 w-4" />
                                        </span>
                                        <span>{text}</span>
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-8 rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm">
                                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#d9bd86]">
                                    Fast response
                                </p>
                                <p className="mt-1.5 text-xs leading-5 text-white/75">
                                    Requests submitted here go directly to our Support Desk so our team can coordinate
                                    and reply by phone and email.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right form column */}
                    <div className="p-6 sm:p-10 lg:p-12">
                        {submittedTicket ? (
                            <div className="flex h-full min-h-[380px] flex-col items-center justify-center text-center">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#1d6b55]">
                                    <CheckCircle2 className="h-8 w-8" />
                                </div>
                                <h3 className="mt-6 font-serif text-3xl tracking-[-0.025em] text-[#17372f]">
                                    Request received
                                </h3>
                                <p className="mt-3 max-w-md text-sm leading-6 text-[#60716c]">
                                    Thank you for reaching out! Our team has received your Bhaderwah service request and
                                    will contact you shortly.
                                </p>
                                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                                    <Link
                                        href="/user/help"
                                        className="inline-flex items-center gap-2 rounded-full bg-[#17372f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1d6b55]"
                                    >
                                        View in Help Centre
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => setSubmittedTicket(null)}
                                        className="inline-flex items-center gap-2 rounded-full border border-[#17372f]/15 bg-white px-6 py-3 text-sm font-semibold text-[#17372f] transition hover:bg-[#f1f4ef]"
                                    >
                                        Send another request
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9b7440]">
                                        Help & service request
                                    </p>
                                    <h3 className="mt-1 font-serif text-2xl tracking-[-0.02em] text-[#17372f] sm:text-3xl">
                                        Write to us
                                    </h3>
                                </div>

                                {/* Service type quick-select chips */}
                                <div>
                                    <label className="mb-2.5 block text-xs font-bold uppercase tracking-[0.14em] text-[#526761]">
                                        What do you need help with?
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {SERVICE_OPTIONS.map((option) => {
                                            const Icon = option.icon;
                                            const active = selectedService === option.id;
                                            return (
                                                <button
                                                    key={option.id}
                                                    type="button"
                                                    onClick={() => handleServicePick(option.id)}
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                                                        active
                                                            ? 'border-[#17372f] bg-[#17372f] text-white shadow-sm'
                                                            : 'border-[#17372f]/15 bg-[#f8f6f0] text-[#17372f] hover:border-[#17372f]/35 hover:bg-[#edf3ee]'
                                                    }`}
                                                >
                                                    <Icon className="h-3.5 w-3.5" />
                                                    {option.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Phone + Subject */}
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="bhaderwah-phone"
                                            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-[#526761]"
                                        >
                                            Phone number *
                                        </label>
                                        <div className="flex h-12 overflow-hidden rounded-xl border border-[#17372f]/15 bg-[#f8f6f0] focus-within:border-[#1d6b55]">
                                            <span className="flex items-center border-r border-[#17372f]/10 px-3.5 text-sm font-bold text-[#60716c]">
                                                <Phone className="mr-1.5 h-3.5 w-3.5" /> +91
                                            </span>
                                            <input
                                                id="bhaderwah-phone"
                                                type="tel"
                                                required
                                                inputMode="numeric"
                                                pattern="[0-9]{10}"
                                                value={phone}
                                                onChange={(event) =>
                                                    setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))
                                                }
                                                placeholder="9876543210"
                                                className="min-w-0 flex-1 bg-transparent px-3.5 text-sm font-semibold text-[#17372f] placeholder:text-[#8c9c97]"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="bhaderwah-subject"
                                            className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-[#526761]"
                                        >
                                            Subject (optional)
                                        </label>
                                        <input
                                            id="bhaderwah-subject"
                                            type="text"
                                            maxLength={120}
                                            value={subject}
                                            onChange={(event) => setSubject(event.target.value)}
                                            placeholder={selectedService}
                                            className="h-12 w-full rounded-xl border border-[#17372f]/15 bg-[#f8f6f0] px-4 text-sm font-medium text-[#17372f] placeholder:text-[#8c9c97] focus:border-[#1d6b55]"
                                        />
                                    </div>
                                </div>

                                {/* Message */}
                                <div>
                                    <label
                                        htmlFor="bhaderwah-message"
                                        className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-[#526761]"
                                    >
                                        How can we help you? *
                                    </label>
                                    <textarea
                                        id="bhaderwah-message"
                                        required
                                        rows={4}
                                        maxLength={2000}
                                        value={message}
                                        onChange={(event) => setMessage(event.target.value)}
                                        placeholder="Share your dates, number of people, hotel/location in Bhaderwah, or the vehicle/service you need…"
                                        className="w-full resize-y rounded-xl border border-[#17372f]/15 bg-[#f8f6f0] p-4 text-sm leading-6 text-[#17372f] placeholder:text-[#8c9c97] focus:border-[#1d6b55]"
                                    />
                                </div>

                                {error && (
                                    <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                        <span>{error}</span>
                                    </div>
                                )}

                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#17372f] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#17372f]/15 transition hover:-translate-y-0.5 hover:bg-[#1d6b55] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                                            </>
                                        ) : (
                                            <>
                                                <Send className="h-4 w-4" /> Send Request
                                            </>
                                        )}
                                    </button>
                                    <p className="text-xs text-[#71817c]">
                                        Track replies anytime under{' '}
                                        <Link href="/user/help" className="font-semibold text-[#1d6b55] underline">
                                            Help Centre
                                        </Link>
                                        .
                                    </p>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
