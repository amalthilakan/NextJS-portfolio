'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { HiArrowRight } from 'react-icons/hi';
import { FaGithub, FaLinkedin, FaEnvelope, FaPhone } from 'react-icons/fa';
import SuccessModal from '@/components/SuccessModal';
import SectionHeader from '@/components/SectionHeader';
import { sendEmail } from '@/app/actions/sendEmail';
import { ContactFormData } from '@/types/contact';
import { slideInLeft, slideInRight } from '@/lib/animations';

const inputCls =
    'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none transition-all placeholder:text-gray-400 focus:border-[#7C4DFF] focus:ring-4 focus:ring-[#7C4DFF]/10 dark:border-white/10 dark:bg-white/[0.03]';

const labelCls = 'mb-2 block font-mono text-xs uppercase tracking-widest text-gray-500';

const cardLink =
    'group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white/90 p-5 backdrop-blur-sm transition-colors hover:border-[#7C4DFF]/50 dark:border-white/10 dark:bg-[#111114]/90';

const socialLink =
    'rounded-xl border border-gray-200 p-3 transition-all hover:-translate-y-0.5 hover:border-[#7C4DFF] hover:text-[#7C4DFF] dark:border-white/10';

export default function ContactSection() {
    const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactFormData>();
    const [isSending, setIsSending] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const onSubmit = async (data: ContactFormData) => {
        setIsSending(true);

        const formData = new FormData();
        formData.append('name', data.name);
        formData.append('email', data.email);
        formData.append('message', data.message);

        const result = await sendEmail(formData);

        setIsSending(false);

        if (result.success) {
            setShowModal(true);
            reset();
        } else {
            toast.error(result.error || 'Failed to send email. Please try again.');
        }
    };

    return (
        <section id="contact" className="relative overflow-hidden border-t border-gray-200 py-28 dark:border-white/10">
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-[480px] w-[480px] rounded-full bg-[#7C4DFF]/15 blur-[120px]" />
            <div className="relative mx-auto max-w-6xl px-6 md:px-12">
                <SectionHeader
                    index="05"
                    label="contact"
                    title={<>Let&apos;s build something <span className="text-[#7C4DFF]">together.</span></>}
                    description="I'm always open to discussing new projects, creative ideas or opportunities to be part of your vision."
                />

                <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
                    <motion.div {...slideInLeft} transition={{ delay: 0.1 }} className="space-y-4">
                        <a
                            href="https://mail.google.com/mail/?view=cm&fs=1&to=amalthilakan111@gmail.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cardLink}
                        >
                            <span className="rounded-xl bg-[#7C4DFF]/10 p-3 text-[#7C4DFF]"><FaEnvelope size={18} /></span>
                            <span className="min-w-0">
                                <span className="block font-mono text-[11px] uppercase tracking-widest text-gray-500">Email</span>
                                <span className="block truncate font-medium text-gray-900 group-hover:text-[#7C4DFF] dark:text-white">amalthilakan111@gmail.com</span>
                            </span>
                        </a>
                        <a href="tel:+918921654839" className={cardLink}>
                            <span className="rounded-xl bg-[#7C4DFF]/10 p-3 text-[#7C4DFF]"><FaPhone size={18} /></span>
                            <span>
                                <span className="block font-mono text-[11px] uppercase tracking-widest text-gray-500">Phone</span>
                                <span className="block font-medium text-gray-900 group-hover:text-[#7C4DFF] dark:text-white">8921654839</span>
                            </span>
                        </a>
                        <div className="flex gap-3 pt-4">
                            <a href="https://github.com/amalthilakan" target="_blank" rel="noopener noreferrer" className={socialLink} aria-label="Visit GitHub profile">
                                <FaGithub size={20} aria-hidden="true" />
                            </a>
                            <a href="https://linkedin.com/in/amalthilakan" target="_blank" rel="noopener noreferrer" className={socialLink} aria-label="Visit LinkedIn profile">
                                <FaLinkedin size={20} aria-hidden="true" />
                            </a>
                        </div>
                    </motion.div>

                    <motion.div
                        {...slideInRight}
                        transition={{ delay: 0.2 }}
                        className="rounded-3xl border border-gray-200 bg-white/90 p-8 backdrop-blur-sm dark:border-white/10 dark:bg-[#111114]/90 md:p-10"
                    >
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                            <div className="grid gap-6 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="contact-name" className={labelCls}>Name</label>
                                    <input id="contact-name" {...register('name', { required: true })} className={inputCls} placeholder="Your name" />
                                    {errors.name && <span className="text-sm text-red-500">This field is required</span>}
                                </div>
                                <div>
                                    <label htmlFor="contact-email" className={labelCls}>Email</label>
                                    <input
                                        id="contact-email"
                                        {...register('email', { required: true, pattern: /^\S+@\S+$/i })}
                                        className={inputCls}
                                        placeholder="you@email.com"
                                    />
                                    {errors.email && <span className="text-sm text-red-500">Valid email is required</span>}
                                </div>
                            </div>
                            <div>
                                <label htmlFor="contact-message" className={labelCls}>Message</label>
                                <textarea
                                    id="contact-message"
                                    {...register('message', { required: true })}
                                    rows={5}
                                    className={`${inputCls} resize-none`}
                                    placeholder="Tell me about your project…"
                                />
                                {errors.message && <span className="text-sm text-red-500">This field is required</span>}
                            </div>
                            <button
                                type="submit"
                                disabled={isSending}
                                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C4DFF] px-6 py-3.5 font-semibold text-white shadow-lg shadow-[#7C4DFF]/30 transition-colors hover:bg-[#6c42e0] disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {isSending ? (
                                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                ) : (
                                    <>Send message <HiArrowRight className="transition-transform group-hover:translate-x-1" /></>
                                )}
                            </button>
                        </form>
                    </motion.div>
                </div>
                <SuccessModal isOpen={showModal} onClose={() => setShowModal(false)} />
            </div>
        </section>
    );
}
