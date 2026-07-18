import { Link, useNavigate } from 'react-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { ToastContainer, toast, Bounce } from 'react-toastify';
import InputField from '../../../components/InputField';
import axios from 'axios';
import firebaseConfig from '../../../firebase/config';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { ArrowRight, ShieldCheck, Sparkles, Eye, EyeOff } from 'lucide-react';
import AuthShell from '../../../components/AuthShell';
import { useState } from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';

const Signin = () => {
  const signinUrl = `${import.meta.env.VITE_BASE_URL}manual-signin`;
  const handleSigninUrl = `${import.meta.env.VITE_BASE_URL}handle-signin`;
  const navigate = useNavigate();

  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);

  const notify = () => {
    toast.success('Sign in Successful!', {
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
      email: '',
      password: '',
    },
    validateOnMount: true,
    validationSchema: Yup.object({
      email: Yup.string().matches(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address').required('Required'),
      password: Yup.string().min(8, 'At least 8 characters').required('Required'),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const result = await axios.post(signinUrl, values);
        if (result.status === 200) {
          const token = result.data.user.token;

          if (token) {
            localStorage.setItem('token', token);
          }

          notify();
          localStorage.setItem('user', JSON.stringify(result.data.user));
          setTimeout(() => navigate('/dashboard'), 1000);
        } else if (result.status === 401 || result.status === 500 || result.status === 404) {
          errorNotify(result.data.message);
        } else {
          errorNotify('Unexpected server response. Try again later');
        }
      } catch {
        errorNotify('Invalid credentials');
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

    if (errorCode === 'auth/operation-not-supported-in-this-environment') {
      errorNotify('Operation not supported in this environment. Try again in a different browser');
      return;
    }

    if (errorCode === 'auth/unauthorized-domain') {
      errorNotify('Unauthorized domain. Contact support');
      return;
    }

    if (errorCode === 'auth/operation-not-allowed') {
      errorNotify('Operation not allowed. Contact support');
      return;
    }

    if (errorCode === 'auth/invalid-credential') {
      errorNotify('Invalid credential. Try again');
      return;
    }

    errorNotify(`Couldn't communicate with ${providerName}. Try again`);
  };

  const googleSignInBtn = () => {
    signInWithPopup(auth, provider)
      .then((result) => {
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const token = credential.accessToken;
        const user = result.user;
        const userData = { username: user.displayName, email: user.email, token, provider: 'google' };

        axios.post(handleSigninUrl, userData)
          .then((result) => {
            if (result.status === 201 || result.status === 200) {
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
      eyebrow={t('auth.signin.eyebrow')}
      title={t('auth.signin.title')}
      subtitle={t('auth.signin.subtitle')}
      bullets={[
        { icon: <ShieldCheck className="h-5 w-5" />, label: t('auth.signin.bullet1Label'), copy: t('auth.signin.bullet1Copy') },
        { icon: <Sparkles className="h-5 w-5" />, label: t('auth.signin.bullet2Label'), copy: t('auth.signin.bullet2Copy') },
      ]}
      footer={
        <p className="text-center text-lg text-slate-600">
          {t('auth.signin.footerText')} <Link to="/signup" className="font-semibold text-indigo-600">{t('auth.signin.footerLink')}</Link>
        </p>
      }
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-lg font-semibold uppercase tracking-[0.22em] text-slate-500">{t('auth.signin.headingEyebrow')}</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">{t('auth.signin.headingTitle')}</h1>
          <p className="text-lg leading-relaxed text-slate-600">{t('auth.signin.headingSubtitle')}</p>
        </div>

        <form className="space-y-5" onSubmit={formik.handleSubmit}>
          <InputField type="text" name="email" label={t('auth.signin.labelEmail')} placeholder={t('auth.signin.placeholderEmail')} formik={formik} autoComplete="email" inputMode="email" />
          
          <InputField 
            type={showPassword ? "text" : "password"} 
            name="password" 
            label={t('auth.signin.labelPassword')} 
            placeholder={t('auth.signin.placeholderPassword')} 
            formik={formik} 
            autoComplete="current-password" 
            actionButton={
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            }
          />

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-lg font-semibold text-indigo-600">
              {t('auth.signin.lostKeys')}
            </Link>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-3xl bg-indigo-500 px-5 text-lg font-bold text-white shadow-[0_18px_36px_-24px_rgba(99,102,241,0.85)] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!formik.isValid || formik.isSubmitting}
          >
            <span>{formik.isSubmitting ? t('auth.signin.btnSigningIn') : t('auth.signin.btnSignIn')}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/signup" className="inline-flex min-h-14 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            {t('auth.signin.btnNewHere')}
          </Link>
          <Link to="/" className="inline-flex min-h-14 items-center justify-center rounded-3xl border border-teal-300 bg-teal-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            {t('auth.signin.btnGoHome')}
          </Link>
        </div>

        <div className="space-y-3 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
          <p className="text-lg font-semibold text-slate-500">{t('auth.signin.continueWith')}</p>
          <button type="button" onClick={() => googleSignInBtn()} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-5 text-lg font-semibold text-slate-900 transition hover:bg-slate-50 active:scale-95">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="none" d="M0 0h48v48H0z"/>
            </svg>
            <span>{t('auth.signInWithGoogle')}</span>
          </button>
        </div>
      </div>
      <ToastContainer position="top-center" theme="light" transition={Bounce} />
    </AuthShell>
  )
}

export default Signin;
