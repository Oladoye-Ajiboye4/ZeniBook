import { Link, useNavigate } from 'react-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { ToastContainer, toast, Bounce } from 'react-toastify';
import InputField from '../../../components/InputField';
import axios from 'axios';
import firebaseConfig from '../../../firebase/config';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { ArrowRight, GitBranch, Sparkles, UserPlus } from 'lucide-react';
import AuthShell from '../../../components/AuthShell';
import { useState, useMemo } from 'react';

const LANGUAGE_STORAGE_KEY = 'zenibook.homepage.language';

const copyByLanguage = {
  en: {
    eyebrow: 'New trader onboarding',
    title: 'Join ZeniBook and start your money story today.',
    subtitle: 'Register now. We keep the flow warm, respectful, and easy to follow.',
    bullet1Label: 'Quick setup',
    bullet1Copy: 'Create your account in a few easy steps.',
    bullet2Label: 'Local language hints',
    bullet2Copy: 'English, Yoruba, and Pidgin stay side by side.',
    footerText: 'Already have an account?',
    footerLink: 'Go back to sign in.',
    headingEyebrow: 'Sign Up',
    headingTitle: 'Build your trader account.',
    headingSubtitle: 'Use simple details, then move straight into the dashboard when you\'re ready.',
    labelUsername: 'Trader Name',
    placeholderUsername: 'e.g. Ayo Market',
    hintUsername: 'Your display name for the dashboard.',
    labelEmail: 'Phone or Email',
    placeholderEmail: 'you@example.com',
    hintEmail: 'We use this to secure your account.',
    labelPassword: 'Password',
    placeholderPassword: 'Create password',
    hintPassword: 'Use 8+ characters with mixed cases and a number.',
    labelConfirm: 'Confirm Password',
    placeholderConfirm: 'Repeat password',
    btnCreating: 'Creating Account...',
    btnCreate: 'Create Account',
    btnBackSignin: 'Back to Sign In',
    btnGoHome: 'Go Home',
    continueWith: 'Or continue with',
    googleSignUp: 'Google sign up',
  },
  yo: {
    eyebrow: 'Iforukọsilẹ oniṣowo tuntun',
    title: 'Darapọ mọ ZeniBook ki o bẹrẹ itan owo rẹ loni.',
    subtitle: 'Forúkọsílẹ̀ bayii. Igbese naa rọrun, bọwọ fun ọ, o si rọrun lati tẹle.',
    bullet1Label: 'Eto iyara',
    bullet1Copy: 'Ṣẹda akanti rẹ ni awọn igbese diẹ.',
    bullet2Label: 'Ede ibilẹ',
    bullet2Copy: 'A n lo Gẹẹsi, Yoruba, ati Pidgin lapapo.',
    footerText: 'Ṣe o ti ni akanti tẹlẹ?',
    footerLink: 'Lọ pada lati wọlé.',
    headingEyebrow: 'Forúkọsílẹ̀',
    headingTitle: 'Ṣẹda akanti oniṣowo rẹ.',
    headingSubtitle: 'Lo awọn alaye ti o rọrun, lẹhinna wọle si dashboard nigbati o ba ṣetan.',
    labelUsername: 'Orukọ Oniṣowo',
    placeholderUsername: 'b.a. Ayo Market',
    hintUsername: 'Orukọ rẹ fun dashboard.',
    labelEmail: 'Foonu tabi Imeeli',
    placeholderEmail: 'you@example.com',
    hintEmail: 'A n lo eyi lati daabobo akanti rẹ.',
    labelPassword: 'Ọrọigbaniwọle',
    placeholderPassword: 'Ṣẹda ọrọigbaniwọle',
    hintPassword: 'Lo ohun kikọ 8+ pẹlu lẹta nla, kekere ati nọmba.',
    labelConfirm: 'Jẹrisi Ọrọigbaniwọle',
    placeholderConfirm: 'Tẹ ọrọigbaniwọle lẹẹkan si',
    btnCreating: 'A n ṣẹda akanti...',
    btnCreate: 'Ṣẹda Akanti',
    btnBackSignin: 'Pada si Wọlé',
    btnGoHome: 'Lọ si Ile',
    continueWith: 'Tabi tẹsiwaju pẹlu',
    googleSignUp: 'Forukọsilẹ pẹlu Google',
  },
  pcm: {
    eyebrow: 'New trader register',
    title: 'Join ZeniBook make you start your money story today.',
    subtitle: 'Register now. We make am simple and easy to follow.',
    bullet1Label: 'Quick setup',
    bullet1Copy: 'Create your account sharp-sharp.',
    bullet2Label: 'Local language',
    bullet2Copy: 'English, Yoruba, and Pidgin dey for you.',
    footerText: 'You don get account already?',
    footerLink: 'Go back to sign in.',
    headingEyebrow: 'Sign Up',
    headingTitle: 'Build your trader account.',
    headingSubtitle: 'Use simple details, then enter dashboard when you dey ready.',
    labelUsername: 'Trader Name',
    placeholderUsername: 'e.g. Ayo Market',
    hintUsername: 'Your name for the dashboard.',
    labelEmail: 'Phone or Email',
    placeholderEmail: 'you@example.com',
    hintEmail: 'We dey use this one to secure your account.',
    labelPassword: 'Password',
    placeholderPassword: 'Create password',
    hintPassword: 'Make e reach 8 characters with big/small letter and number.',
    labelConfirm: 'Confirm Password',
    placeholderConfirm: 'Repeat password',
    btnCreating: 'Creating Account...',
    btnCreate: 'Create Account',
    btnBackSignin: 'Back to Sign In',
    btnGoHome: 'Go Home',
    continueWith: 'Or continue with',
    googleSignUp: 'Google sign up',
  }
};

const Signup = () => {
  const signupUrl = `${import.meta.env.VITE_BASE_URL}handle-signup`;
  const manualSignupUrl = `${import.meta.env.VITE_BASE_URL}manual-signup`;
  const navigate = useNavigate();

  const [language] = useState(() => {
    const storedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return ['en', 'yo', 'pcm'].includes(storedLanguage) ? storedLanguage : 'en';
  });

  const text = useMemo(() => copyByLanguage[language] || copyByLanguage.en, [language]);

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

  const githubSignUpBtn = () => {
    signInWithPopup(auth, githubProvider)
      .then((result) => {
        const credential = GithubAuthProvider.credentialFromResult(result);
        const token = credential.accessToken;
        const user = result.user;
        const userData = { username: user.displayName, email: user.email, token, provider: 'github' };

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
        handlePopupError('GitHub', error.code);
      });
  };


  return (
    <AuthShell
      eyebrow={text.eyebrow}
      title={text.title}
      subtitle={text.subtitle}
      bullets={[
        { icon: <UserPlus className="h-5 w-5" />, label: text.bullet1Label, copy: text.bullet1Copy },
        { icon: <Sparkles className="h-5 w-5" />, label: text.bullet2Label, copy: text.bullet2Copy },
      ]}
      footer={
        <p className="text-center text-lg text-slate-600">
          {text.footerText} <Link to="/signin" className="font-semibold text-indigo-600">{text.footerLink}</Link>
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
          <InputField type="text" name="username" label={text.labelUsername} placeholder={text.placeholderUsername} hint={text.hintUsername} formik={formik} autoComplete="username" />
          <InputField type="text" name="email" label={text.labelEmail} placeholder={text.placeholderEmail} hint={text.hintEmail} formik={formik} autoComplete="email" inputMode="email" />
          <InputField type="password" name="password" label={text.labelPassword} placeholder={text.placeholderPassword} hint={text.hintPassword} formik={formik} autoComplete="new-password" />
          <InputField type="password" name="confirmPassword" label={text.labelConfirm} placeholder={text.placeholderConfirm} formik={formik} autoComplete="new-password" />

          <button
            type="submit"
            className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-3xl bg-teal-400 px-5 text-lg font-bold text-slate-900 shadow-[0_18px_36px_-24px_rgba(45,212,191,0.85)] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!formik.isValid || formik.isSubmitting}
          >
            <span>{formik.isSubmitting ? text.btnCreating : text.btnCreate}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/signin" className="inline-flex min-h-14 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            {text.btnBackSignin}
          </Link>
          <Link to="/" className="inline-flex min-h-14 items-center justify-center rounded-3xl border border-teal-300 bg-teal-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            {text.btnGoHome}
          </Link>
        </div>

        <div className="space-y-3 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
          <p className="text-lg font-semibold text-slate-500">{text.continueWith}</p>
          <button type="button" onClick={() => googleSignUpBtn()} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <span>{text.googleSignUp}</span>
          </button>
         
        </div>
      </div>
      <ToastContainer position="top-center" theme="light" transition={Bounce} />
    </AuthShell>
  )
}

export default Signup;
