import React from 'react'

const InputField = ({ type, name, label, placeholder, hint, formik, autoComplete, inputMode }) => {
  const hasError = formik.touched[name] && formik.errors[name];

  return (
    <label className="flex w-full flex-col gap-2 text-slate-900">
      <span className="text-lg font-semibold text-slate-900">{label || placeholder}</span>
      <input
        className={`h-14 rounded-2xl border bg-white px-4 text-lg text-slate-900 outline-none transition duration-200 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 ${hasError ? 'border-rose-400' : 'border-slate-200'
          }`}
        type={type}
        placeholder={placeholder}
        name={name}
        autoComplete={autoComplete}
        inputMode={inputMode}
        value={formik.values[name]}
        onChange={formik.handleChange}
        onBlur={formik.handleBlur}
        aria-invalid={Boolean(hasError)}
      />
      {hint ? <span className="text-base text-slate-600">{hint}</span> : null}
      {hasError ? <span className="text-base font-medium text-rose-600">{formik.errors[name]}</span> : null}
    </label>
  );
};

export default InputField