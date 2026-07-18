import { Link, useNavigate } from 'react-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { ToastContainer, toast, Bounce } from 'react-toastify';
import InputField from '../../../components/InputField';
import axios from 'axios';
import firebaseConfig from '../../../firebase/config';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { ArrowRight, Sparkles, UserPlus, Eye, EyeOff } from 'lucide-react';
import AuthShell from '../../../components/AuthShell';
import { useState } from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';

const Signup = () => {
  const signupUrl = `${import.meta.env.VITE_BASE_URL}handle-signup`;
  const manualSignupUrl = `${import.meta.env.VITE_BASE_URL}manual-signup`;
  const navigate = useNavigate();

  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const notify = () => {
    toast.success('Sign up Successful!', {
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

  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  const githubProvider = new GithubAuthProvider();
  auth.useDeviceLanguage();

  const formik = useFormik({
    initialValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    validateOnMount: true,
    validationSchema: Yup.object({
      username: Yup.string().matches(/^[a-zA-Z_][a-zA-Z0-9_]{2,29}$/, 'Invalid username').required('Required'),
      email: Yup.string().matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address').required('Required'),
      password: Yup.string().min(8, 'At least 8 characters').required('Required'),
      confirmPassword: Yup.string().oneOf([Yup.ref('password'), null], 'Passwords must match').required('Required'),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const result = await axios.post(manualSignupUrl, values);
        if (result.status === 201) {
          notify();
          setTimeout(() => navigate('/signin'), 1000);
        }
      } catch {
        errorNotify('Server error. Try again later');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handlePopupError = (providerName, errorCode) => {
    if (errorCode === 'auth/popup-closed-by-user') {
      errorNotify('Popup closed by user. Try again');
      return;
    }

    if (errorCode === 'auth/cancelled-popup-request') {
      errorNotify('Cancelled popup request. Try again');
      return;
    }

    if (errorCode === 'auth/popup-blocked') {
      errorNotify('Popup blocked by browser. Allow popups and try again');
      return;
    }

    if (errorCode === 'auth/invalid-credential') {
      errorNotify('Invalid credential. Try again');
      return;
    }

    if (errorCode === 'auth/account-exists-with-different-credential') {
      errorNotify('An account already exists with the same email but different sign-in credentials. Try signing in with a different method.');
      return;
    }

    errorNotify(`Couldn't communicate with ${providerName}. Try again`);
  };

  const googleSignUpBtn = () => {
    signInWithPopup(auth, provider)
      .then((result) => {
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const token = credential.accessToken;
        const user = result.user;
        const userData = { username: user.displayName, email: user.email, token, provider: 'google' };

        axios.post(signupUrl, userData)
          .then((result) => {
            if (result.status === 201) {
              const token = result.data.user.token;

              if (token) {
                localStorage.setItem('token', token);
              }

              notify();
              localStorage.setItem('user', JSON.stringify(result.data.user));
              setTimeout(() => navigate('/dashboard'), 1000);
            }
          })
          .catch(() => {
            errorNotify('Server error. Try again later');
          });
      })
      .catch((error) => {
        handlePopupError('Google', error.code);
      });
  };

  return (
    <AuthShell
      eyebrow={t('auth.signup.eyebrow')}
      title={t('auth.signup.title')}
      subtitle={t('auth.signup.subtitle')}
      bullets={[
        { icon: <UserPlus className="h-5 w-5" />, label: t('auth.signup.bullet1Label'), copy: t('auth.signup.bullet1Copy') },
        { icon: <Sparkles className="h-5 w-5" />, label: t('auth.signup.bullet2Label'), copy: t('auth.signup.bullet2Copy') },
      ]}
      footer={
        <p className="text-center text-lg text-slate-600">
          {t('auth.signup.footerText')} <Link to="/signin" className="font-semibold text-indigo-600">{t('auth.signup.footerLink')}</Link>
        </p>
      }
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-lg font-semibold uppercase tracking-[0.22em] text-slate-500">{t('auth.signup.headingEyebrow')}</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">{t('auth.signup.headingTitle')}</h1>
          <p className="text-lg leading-relaxed text-slate-600">{t('auth.signup.headingSubtitle')}</p>
        </div>

        <form className="space-y-5" onSubmit={formik.handleSubmit}>
          <InputField type="text" name="username" label={t('auth.signup.labelUsername')} placeholder={t('auth.signup.placeholderUsername')} hint={t('auth.signup.hintUsername')} formik={formik} autoComplete="username" />
          <InputField type="text" name="email" label={t('auth.signup.labelEmail')} placeholder={t('auth.signup.placeholderEmail')} hint={t('auth.signup.hintEmail')} formik={formik} autoComplete="email" inputMode="email" />
          
          <InputField 
            type={showPassword ? "text" : "password"} 
            name="password" 
            label={t('auth.signup.labelPassword')} 
            placeholder={t('auth.signup.placeholderPassword')} 
            hint={t('auth.signup.hintPassword')} 
            formik={formik} 
            autoComplete="new-password" 
            actionButton={
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="p-2 text-slate-400 hover:text-teal-600 transition-colors"
                aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            }
          />
          
          <InputField 
            type={showConfirmPassword ? "text" : "password"} 
            name="confirmPassword" 
            label={t('auth.signup.labelConfirm')} 
            placeholder={t('auth.signup.placeholderConfirm')} 
            formik={formik} 
            autoComplete="new-password" 
            actionButton={
              <button 
                type="button" 
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="p-2 text-slate-400 hover:text-teal-600 transition-colors"
                aria-label={showConfirmPassword ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            }
          />

          <button
            type="submit"
            className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-3xl bg-teal-400 px-5 text-lg font-bold text-slate-900 shadow-[0_18px_36px_-24px_rgba(45,212,191,0.85)] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!formik.isValid || formik.isSubmitting}
          >
            <span>{formik.isSubmitting ? t('auth.signup.btnCreating') : t('auth.signup.btnCreate')}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/signin" className="inline-flex min-h-14 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            {t('auth.signup.btnBackSignin')}
          </Link>
          <Link to="/" className="inline-flex min-h-14 items-center justify-center rounded-3xl border border-teal-300 bg-teal-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            {t('auth.signup.btnGoHome')}
          </Link>
        </div>

        <div className="space-y-3 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
          <p className="text-lg font-semibold text-slate-500">{t('auth.signup.continueWith')}</p>
          <button type="button" onClick={() => googleSignUpBtn()} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-5 text-lg font-semibold text-slate-900 transition hover:bg-slate-50 active:scale-95">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="none" d="M0 0h48v48H0z"/>
            </svg>
            <span>{t('auth.signUpWithGoogle')}</span>
          </button>
         
        </div>
      </div>
      <ToastContainer position="top-center" theme="light" transition={Bounce} />
    </AuthShell>
  )
}

export default Signup;
