import { Link, useNavigate } from 'react-router';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { ToastContainer, toast, Bounce } from 'react-toastify';
import InputField from '../../../components/InputField';
import axios from 'axios';
import firebaseConfig from '../../../firebase/config';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, GithubAuthProvider } from 'firebase/auth';
import { ArrowRight, GitBranch, ShieldCheck, Sparkles } from 'lucide-react';
import AuthShell from '../../../components/AuthShell';

const Signin = () => {
  const signinUrl = `${import.meta.env.VITE_BASE_URL}manual-signin`;
  const navigate = useNavigate();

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

        axios.post(signinUrl, userData)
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

        axios.post(signinUrl, userData)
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
      eyebrow="Welcome back"
      title="Sign in and keep your money story sharp-sharp."
      subtitle="Káwọn oníṣòwò, your account dey ready for a clean return into the dashboard."
      bullets={[
        { icon: <ShieldCheck className="h-5 w-5" />, label: 'Secure entry', copy: 'Your login stays protected and simple.' },
        { icon: <Sparkles className="h-5 w-5" />, label: 'Fast access', copy: 'Get back to your market ledger quickly.' },
      ]}
      footer={
        <p className="text-center text-lg text-slate-600">
          New to ZeniBook? <Link to="/signup" className="font-semibold text-indigo-600">Create your trader account.</Link>
        </p>
      }
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-lg font-semibold uppercase tracking-[0.22em] text-slate-500">Login / Wọlé</p>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Kábọ̀ trader, let&apos;s continue.</h1>
          <p className="text-lg leading-relaxed text-slate-600">Use your phone or email. We keep the form calm, clear, and easy to tap.</p>
        </div>

        <form className="space-y-5" onSubmit={formik.handleSubmit}>
          <InputField type="text" name="email" label="Phone or Email" placeholder="you@example.com" formik={formik} autoComplete="email" inputMode="email" />
          <InputField type="password" name="password" label="Password" placeholder="Your password" formik={formik} autoComplete="current-password" />

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-lg font-semibold text-indigo-600">
              Lost your keys?
            </Link>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-indigo-500 px-5 text-lg font-bold text-white shadow-[0_18px_36px_-24px_rgba(99,102,241,0.85)] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!formik.isValid || formik.isSubmitting}
          >
            <span>{formik.isSubmitting ? 'Signing In...' : 'Sign In / Wọlé'}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/signup" className="inline-flex min-h-14 items-center justify-center rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            I&apos;m New Here
          </Link>
          <Link to="/" className="inline-flex min-h-14 items-center justify-center rounded-[1.5rem] border border-teal-300 bg-teal-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            Go Home
          </Link>
        </div>

        <div className="space-y-3 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
          <p className="text-lg font-semibold text-slate-500">Or continue with</p>
          <button type="button" onClick={() => googleSignInBtn()} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] border border-slate-200 bg-white px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            <Mail className="h-5 w-5 text-indigo-500" />
            <span>Google sign in</span>
          </button>
          <button type="button" onClick={() => githubSignInBtn()} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-slate-900 px-5 text-lg font-semibold text-white transition active:scale-95">
            <GitBranch className="h-5 w-5" />
            <span>GitHub sign in</span>
          </button>
        </div>
      </div>
      <ToastContainer position="top-center" theme="light" transition={Bounce} />
    </AuthShell>
  )
}

export default Signin;