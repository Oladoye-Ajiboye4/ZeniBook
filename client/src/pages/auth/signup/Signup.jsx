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

const Signup = () => {
  const signupUrl = `${import.meta.env.VITE_BASE_URL}handle-signup`;
  const manualSignupUrl = `${import.meta.env.VITE_BASE_URL}manual-signup`;
  const navigate = useNavigate();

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
      eyebrow="New trader onboarding"
      title="Join ZeniBook and start your money story today."
      subtitle="Forúkọsílẹ̀ now. We keep the flow warm, respectful, and easy to follow."
      bullets={[
        { icon: <UserPlus className="h-5 w-5" />, label: 'Quick setup', copy: 'Create your account in a few easy steps.' },
        { icon: <Sparkles className="h-5 w-5" />, label: 'Local language hints', copy: 'English, Yoruba, and Pidgin stay side by side.' },
      ]}
      footer={
        <p className="text-center text-lg text-slate-600">
          Already have an account? <Link to="/signin" className="font-semibold text-indigo-600">Go back to sign in.</Link>
        </p>
      }
    >
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-lg font-semibold uppercase tracking-[0.22em] text-slate-500">Sign Up / Forúkọsílẹ̀</p>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Build your trader account.</h1>
          <p className="text-lg leading-relaxed text-slate-600">Use simple details, then move straight into the dashboard when you&apos;re ready.</p>
        </div>

        <form className="space-y-5" onSubmit={formik.handleSubmit}>
          <InputField type="text" name="username" label="Trader Name" placeholder="e.g. Ayo Market" hint="Your display name for the dashboard." formik={formik} autoComplete="username" />
          <InputField type="text" name="email" label="Phone or Email" placeholder="you@example.com" hint="We use this to secure your account." formik={formik} autoComplete="email" inputMode="email" />
          <InputField type="password" name="password" label="Password" placeholder="Create password" hint="Use 8+ characters with mixed cases and a number." formik={formik} autoComplete="new-password" />
          <InputField type="password" name="confirmPassword" label="Confirm Password" placeholder="Repeat password" formik={formik} autoComplete="new-password" />

          <button
            type="submit"
            className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-teal-400 px-5 text-lg font-bold text-slate-900 shadow-[0_18px_36px_-24px_rgba(45,212,191,0.85)] transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={!formik.isValid || formik.isSubmitting}
          >
            <span>{formik.isSubmitting ? 'Creating Account...' : 'Create Account / Wọlé'}</span>
            <ArrowRight className="h-5 w-5" />
          </button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/signin" className="inline-flex min-h-14 items-center justify-center rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            Back to Sign In
          </Link>
          <Link to="/" className="inline-flex min-h-14 items-center justify-center rounded-[1.5rem] border border-teal-300 bg-teal-50 px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            Go Home
          </Link>
        </div>

        <div className="space-y-3 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
          <p className="text-lg font-semibold text-slate-500">Or continue with</p>
          <button type="button" onClick={() => googleSignUpBtn()} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] border border-slate-200 bg-white px-5 text-lg font-semibold text-slate-900 transition active:scale-95">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            <span>Google sign up</span>
          </button>
          <button type="button" onClick={() => githubSignUpBtn()} className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-[1.5rem] bg-slate-900 px-5 text-lg font-semibold text-white transition active:scale-95">
            <GitBranch className="h-5 w-5" />
            <span>GitHub sign up</span>
          </button>
        </div>
      </div>
      <ToastContainer position="top-center" theme="light" transition={Bounce} />
    </AuthShell>
  )
}

export default Signup;