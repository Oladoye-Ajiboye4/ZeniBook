import { Link, useNavigate } from 'react-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { ToastContainer, toast, Bounce } from 'react-toastify';
import InputField from '../../../components/InputField';
import axios from 'axios';
import firebaseConfig from '../../../firebase/config';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { ArrowRight, GitBranch, ShieldCheck, Sparkles, Mail } from 'lucide-react';
import AuthShell from '../../../components/AuthShell';
import { useState, useMemo } from 'react';

const LANGUAGE_STORAGE_KEY = 'zenibook.homepage.language';

const copyByLanguage = {
  en: {
    eyebrow: 'Welcome back',
    title: 'Sign in and keep your money story sharp-sharp.',
    subtitle: 'Your account is ready for a clean return into the dashboard.',
    bullet1Label: 'Secure entry',
    bullet1Copy: 'Your login stays protected and simple.',
    bullet2Label: 'Fast access',
    bullet2Copy: 'Get back to your market ledger quickly.',
    footerText: 'New to ZeniBook?',
    footerLink: 'Create your trader account.',
    headingEyebrow: 'Login',
    headingTitle: 'Welcome trader, let\'s continue.',
    headingSubtitle: 'Use your email. We keep the form calm, clear, and easy to tap.',
    labelEmail: 'Email',
    placeholderEmail: 'you@example.com',
    labelPassword: 'Password',
    placeholderPassword: 'Your password',
    lostKeys: 'Lost your keys?',
    btnSigningIn: 'Signing In...',
    btnSignIn: 'Sign In',
    btnNewHere: "I'm New Here",
    btnGoHome: 'Go Home',
    continueWith: 'Or continue with',
    googleSignIn: 'Google sign in',
  },
  yo: {
    eyebrow: 'E kaabo pada',
    title: 'Wọlé ki o si tesiwaju pẹlu akosile owo rẹ.',
    subtitle: 'Akanti rẹ ti ṣetan fun iṣẹ rẹ ninu dashboard.',
    bullet1Label: 'Abo to daju',
    bullet1Copy: 'Wíwọlé rẹ wa ni ailewu ati irọrun.',
    bullet2Label: 'Iṣẹ iyara',
    bullet2Copy: 'Pada si iwe owo ọja rẹ ni kiakia.',
    footerText: 'Ṣe o jẹ tuntun si ZeniBook?',
    footerLink: 'Ṣii akanti oniṣowo rẹ.',
    headingEyebrow: 'Wọlé',
    headingTitle: 'Kábọ̀ trader, jẹ ki a tẹsiwaju.',
    headingSubtitle: 'Lo email rẹ. A jẹ ki fọọmu yii rọrun, kede, ati rọrun lati lo.',
    labelEmail: 'Imeeli',
    placeholderEmail: 'you@example.com',
    labelPassword: 'Ọrọigbaniwọle',
    placeholderPassword: 'Ọrọigbaniwọle rẹ',
    lostKeys: 'Se o gbagbe ọrọigbaniwọle?',
    btnSigningIn: 'A n wọlé...',
    btnSignIn: 'Wọlé',
    btnNewHere: 'Mo jẹ tuntun nibi',
    btnGoHome: 'Lọ si Ile',
    continueWith: 'Tabi tẹsiwaju pẹlu',
    googleSignIn: 'Wọlé pẹlu Google',
  },
  pcm: {
    eyebrow: 'Welcome back',
    title: 'Sign in make your money story dey sharp-sharp.',
    subtitle: 'Your account dey ready make you enter dashboard clean.',
    bullet1Label: 'Secure entry',
    bullet1Copy: 'Your login dey protected and simple.',
    bullet2Label: 'Fast access',
    bullet2Copy: 'Go back to your market ledger sharp-sharp.',
    footerText: 'You be new to ZeniBook?',
    footerLink: 'Create your trader account.',
    headingEyebrow: 'Login',
    headingTitle: 'Welcome trader, make we continue.',
    headingSubtitle: 'Use your email. We make the form clear and easy to tap.',
    labelEmail: 'Email',
    placeholderEmail: 'you@example.com',
    labelPassword: 'Password',
    placeholderPassword: 'Your password',
    lostKeys: 'You don forget your password?',
    btnSigningIn: 'Signing In...',
    btnSignIn: 'Sign In',
    btnNewHere: "I Be New Here",
    btnGoHome: 'Go Home',
    continueWith: 'Or continue with',
    googleSignIn: 'Google sign in',
  }
};

const Signin = () => {
  const signinUrl = `${import.meta.env.VITE_BASE_URL}manual-signin`;
  const handleSigninUrl = `${import.meta.env.VITE_BASE_URL}handle-signin`;
  const navigate = useNavigate();

  const [language] = useState(() => {
    const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return ['en', 'yo', 'pcm'].includes(storedLanguage) ? storedLanguage : 'en';
  });

  const text = useMemo(() => copyByLanguage[language] || copyByLanguage.en, [language]);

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

  const githubSignInBtn = () => {
    signInWithPopup(auth, githubProvider)
      .then((result) => {
        const credential = GithubAuthProvider.credentialFromResult(result);
        const token = credential.accessToken;
        const user = result.user;
        const userData = { username: user.displayName, email: user.email, token, provider: 'github' };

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
        handlePopupError('GitHub', error.code);
      });
  };

  return (
    <AuthShell
      eyebrow={text.eyebrow}
      title={text.title}
      subtitle={text.subtitle}
      bullets={[
        { icon: <ShieldCheck className="h-5 w-5" />, label: text.bullet1Label, copy: text.bullet1Copy },
        { icon: <Sparkles className="h-5 w-5" />, label: text.bullet2Label, copy: text.bullet2Copy },
      ]}
      footer={
        <p className="text-center text-lg text-slate-600">
          {text.footerText} <Link to="/signup" className="font-semibold text-indigo-600">{text.footerLink}</Link>
        </p>
      }
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-lg font-semibold uppercase tracking-[0.22em] text-slate-500">{text.headingEyebrow}</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900">{text.headingTitle}</h1>
          <p className="text-lg leading-relaxed text-slate-600">{text.headingSubtitle}</p>
        </div>

        <form className="space-y-5" onSubmit={formik.handleSubmit}>
          <InputField type="text" name="email" label={text.labelEmail} placeholder={text.placeholderEmail} formik={formik} autoComplete="email" inputMode="email" />
          <InputField type="password" name="password" label={text.labelPassword} placeholder={text.placeholderPassword} formik={formik} autoComplete="current-password" />

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-lg font-semibold text-indigo-600">
              {text.lostKeys}
            </Link>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-3xl bg-indigo-500 px-5 text-lg font-bold text-white shadow-[0_18px_36px_-24px_rgba(99,102,241,0.85)] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!formik.isValid || formik.isSubmitting}
          >
            <span>{formik.isSubmitting ? text.btnSigningIn : text.btnSignIn}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/signup" className="inline-flex min-h-14 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            {text.btnNewHere}
          </Link>
          <Link to="/" className="inline-flex min-h-14 items-center justify-center rounded-3xl border border-teal-300 bg-teal-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            {text.btnGoHome}
          </Link>
        </div>

        <div className="space-y-3 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
          <p className="text-lg font-semibold text-slate-500">{text.continueWith}</p>
          <button type="button" onClick={() => googleSignInBtn()} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            <Mail className="h-5 w-5 text-indigo-500" />
            <span>{text.googleSignIn}</span>
          </button>
        </div>
      </div>
      <ToastContainer position="top-center" theme="light" transition={Bounce} />
    </AuthShell>
  )
}

export default Signin;
