import { Link, useNavigate } from 'react-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { ToastContainer, toast, Bounce } from 'react-toastify';
import InputField from '../../../components/InputField';
import axios from 'axios';
import { ArrowRight, MailQuestion, ShieldCheck } from 'lucide-react';
import AuthShell from '../../../components/AuthShell';
import { useState } from 'react';

const ForgotPassword = () => {

    const forgotPasswordUrl = `${import.meta.env.VITE_BASE_URL}forgot-password`;

    const [isSubmitted, setIsSubmitted] = useState(false);
    const navigate = useNavigate();

    // Toastify notification for success
    const notify = (message) => {
        toast.success(message, {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            theme: "light",
            transition: Bounce,
        });
    };

    // Toastify notification for error 
    const errorNotify = (errorMessage) => {
        toast.error(`${errorMessage}`, {
            position: "top-center",
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            theme: "light",
            transition: Bounce,
        });
    };

    // Formik handles all form validations and state management
    const formik = useFormik({
        initialValues: {
            email: '',
        },
        validateOnMount: true,
        validationSchema: Yup.object({
            email: Yup.string()
                .matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address')
                .required('Required'),
        }),
        onSubmit: async (values, { setSubmitting }) => {
            try {
                const result = await axios.post(forgotPasswordUrl, values);
                if (result.status === 200) {
                    notify('Password reset link sent to your email!');
                    setIsSubmitted(true);
                    setTimeout(() => {
                        navigate('/signin');
                    }, 3000);
                } else {
                    errorNotify('Something went wrong. Try again later');
                }
            } catch (error) {
                console.log(error);
                if (error.response && error.response.status === 404) {
                    errorNotify('Email not found in our system');
                } else if (error.response && error.response.data && error.response.data.message) {
                    errorNotify(error.response.data.message);
                } else {
                    errorNotify('Unable to process request. Try again later');
                }
            } finally {
                setSubmitting(false);
            }
        },
    });

    return (
        <AuthShell
            eyebrow="Lost your keys?"
            title="Sọ nkan ninu nkan nù? Let&apos;s send a reset link."
            subtitle="We keep the password reset flow clear, secure, and easy for older traders to follow."
            bullets={[
                { icon: <ShieldCheck className="h-5 w-5" />, label: 'Secure link', copy: 'We send a fresh reset link to your email.' },
                { icon: <MailQuestion className="h-5 w-5" />, label: 'Simple recovery', copy: 'One step, one code path, no stress.' },
            ]}
            footer={
                <p className="text-center text-lg text-slate-600">
                    Remembered it? <Link to="/signin" className="font-semibold text-indigo-600">Go back to sign in.</Link>
                </p>
            }
        >
            {!isSubmitted ? (
                <div className='space-y-6'>
                    <div className='space-y-3'>
                        <p className='text-lg font-semibold uppercase tracking-[0.22em] text-slate-500'>Password Reset</p>
                        <h1 className='text-4xl font-black tracking-tight text-slate-900'>Need a fresh start?</h1>
                        <p className='text-lg leading-relaxed text-slate-600'>Drop your email and we&apos;ll send the reset link to your inbox.</p>
                    </div>

                    <form className='space-y-5' onSubmit={formik.handleSubmit}>
                        <InputField type="text" name="email" label="Phone or Email" placeholder="you@example.com" formik={formik} autoComplete="email" inputMode="email" />

                        <button
                            type='submit'
                            className='inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-indigo-500 px-5 text-lg font-bold text-white shadow-[0_18px_36px_-24px_rgba(99,102,241,0.85)] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60'
                            disabled={!formik.isValid || formik.isSubmitting}
                        >
                            <span>{formik.isSubmitting ? 'Sending...' : 'Send Reset Link'}</span>
                            <ArrowRight className='h-5 w-5' />
                        </button>
                    </form>

                    <div className='grid gap-3 sm:grid-cols-2'>
                        <Link className='inline-flex min-h-14 items-center justify-center rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95' to='/signin'>
                            Back to Sign In
                        </Link>
                        <Link className='inline-flex min-h-14 items-center justify-center rounded-[1.5rem] border border-teal-300 bg-teal-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95' to='/'>
                            Go Home
                        </Link>
                    </div>
                </div>
            ) : (
                <div className='flex flex-col gap-4 items-center text-center'>
                    <div className='inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-500'>
                        <ShieldCheck className='h-8 w-8' />
                    </div>
                    <h2 className='text-3xl font-black text-slate-900'>Check your email</h2>
                    <p className='text-lg text-slate-600'>
                        We&apos;ve sent a password reset link to <span className='font-semibold text-slate-900'>{formik.values.email}</span>
                    </p>
                    <p className='text-lg text-slate-500'>Didn't receive it? Check your spam folder or try again.</p>
                    <Link to='/signin' className='inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-indigo-500 px-5 text-lg font-semibold text-white transition active:scale-95'>
                        Back to Sign In
                    </Link>
                </div>
            )}
            <ToastContainer position="top-center" theme="light" transition={Bounce} />
        </AuthShell>
    );
};

export default ForgotPassword;
