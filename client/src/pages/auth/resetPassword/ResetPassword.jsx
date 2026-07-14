import { Link, useNavigate, useSearchParams } from 'react-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { ToastContainer, toast, Bounce } from 'react-toastify';
import InputField from '../../../components/InputField';
import axios from 'axios';
import { ArrowRight, ShieldCheck, LockKeyhole } from 'lucide-react';
import AuthShell from '../../../components/AuthShell';
import { useEffect, useState } from 'react';

const ResetPassword = () => {
    const resetPasswordUrl = `${import.meta.env.VITE_BASE_URL}reset-password`;
    const [searchParams] = useSearchParams();
    const [isSubmitted, setIsSubmitted] = useState(false);
    const navigate = useNavigate();
    const token = searchParams.get('token');
    const tokenValid = Boolean(token);

    const notify = (message) => {
        toast.success(message, {
            position: 'top-center',
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            theme: 'light',
            transition: Bounce,
        });
    };

    const errorNotify = (errorMessage) => {
        toast.error(`${errorMessage}`, {
            position: 'top-center',
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: false,
            pauseOnHover: true,
            draggable: true,
            theme: 'light',
            transition: Bounce,
        });
    };

    useEffect(() => {
        if (!token) {
            errorNotify('Invalid or missing reset token');
        }
    }, [token]);

    const formik = useFormik({
        initialValues: {
            password: '',
            confirmPassword: '',
        },
        validateOnMount: true,
        validationSchema: Yup.object({
            password: Yup.string().min(8, 'Password must be at least 8 characters').required('Required'),
            confirmPassword: Yup.string().oneOf([Yup.ref('password'), null], 'Passwords must match').required('Required'),
        }),
        onSubmit: async (values, { setSubmitting }) => {
            try {
                const result = await axios.post(resetPasswordUrl, { token, password: values.password });
                if (result.status === 200) {
                    notify('Password reset successful!');
                    setIsSubmitted(true);
                    setTimeout(() => {
                        navigate('/signin');
                    }, 3000);
                } else {
                    errorNotify('Something went wrong. Try again later');
                }
            } catch (error) {
                if (error.response && error.response.status === 400) {
                    errorNotify('Invalid or expired token. Request a new reset link');
                } else if (error.response && error.response.data && error.response.data.message) {
                    errorNotify(error.response.data.message);
                } else {
                    errorNotify('Unable to reset password. Try again later');
                }
            } finally {
                setSubmitting(false);
            }
        },
    });

    return (
        <AuthShell
            eyebrow="Create new password"
            title="Set a fresh password and continue trading safely."
            subtitle="A secure reset flow keeps your account clean and your ledger protected."
            bullets={[
                { icon: <ShieldCheck className="h-5 w-5" />, label: 'Strong security', copy: 'Use a password you have not used before.' },
                { icon: <LockKeyhole className="h-5 w-5" />, label: 'Clear recovery', copy: 'Reset and return to the sign in screen with confidence.' },
            ]}
            footer={
                <p className="text-center text-lg text-slate-600">
                    Need another link? <Link to="/forgot-password" className="font-semibold text-indigo-600">Request a new one.</Link>
                </p>
            }
        >
            {!isSubmitted && tokenValid ? (
                <div className='space-y-6'>
                    <div className='space-y-3'>
                        <p className='text-lg font-semibold uppercase tracking-[0.22em] text-slate-500'>Reset Password</p>
                        <h1 className='text-4xl font-black tracking-tight text-slate-900'>Enter a strong new password.</h1>
                        <p className='text-lg leading-relaxed text-slate-600'>Keep it long, keep it clear, and use a mix of letters and numbers.</p>
                    </div>

                    <form className='space-y-5' onSubmit={formik.handleSubmit}>
                        <InputField type="password" name="password" label="New Password" placeholder="Create password" hint="At least 8 characters with uppercase, lowercase, and a number." formik={formik} autoComplete="new-password" />
                        <InputField type="password" name="confirmPassword" label="Confirm New Password" placeholder="Repeat password" formik={formik} autoComplete="new-password" />

                        <button
                            type='submit'
                            className='inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-indigo-500 px-5 text-lg font-bold text-white shadow-[0_18px_36px_-24px_rgba(99,102,241,0.85)] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60'
                            disabled={!formik.isValid || formik.isSubmitting}
                        >
                            <span>{formik.isSubmitting ? 'Resetting...' : 'Reset Password'}</span>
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
            ) : isSubmitted ? (
                <div className='flex flex-col gap-4 items-center text-center'>
                    <div className='inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-500'>
                        <ShieldCheck className='h-8 w-8' />
                    </div>
                    <h2 className='text-3xl font-black text-slate-900'>Password reset successful</h2>
                    <p className='text-lg text-slate-600'>
                        Your password has been changed successfully. You can now sign in with your new password.
                    </p>
                    <Link
                        to='/signin'
                        className='inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-indigo-500 px-5 text-lg font-semibold text-white transition active:scale-95'
                    >
                        Sign In Now
                    </Link>
                </div>
            ) : (
                <div className='flex flex-col gap-4 items-center text-center'>
                    <div className='inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500'>
                        <LockKeyhole className='h-8 w-8' />
                    </div>
                    <h2 className='text-3xl font-black text-slate-900'>Invalid or expired link</h2>
                    <p className='text-lg text-slate-600'>
                        This password reset link is invalid or has expired. Please request a new one.
                    </p>
                    <Link
                        to='/forgot-password'
                        className='inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-indigo-500 px-5 text-lg font-semibold text-white transition active:scale-95'
                    >
                        Request New Link
                    </Link>
                </div>
            )}
            <ToastContainer position="top-center" theme="light" transition={Bounce} />
        </AuthShell>
    );
};

export default ResetPassword;
