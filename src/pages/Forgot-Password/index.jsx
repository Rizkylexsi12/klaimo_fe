import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import Input from "../../components/Input";
import Button from "../../components/Button";

function ForgotPassword() {
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data) => {
    console.log("Forgot password email:", data);
    setSubmittedEmail(data.email);
  };

  const handleResend = () => {
    setSubmittedEmail("");
    reset();
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 text-white font-bold text-xl mb-4 shadow-sm">
            K
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Lupa Password?</h1>
          <p className="text-sm text-slate-500 mt-1">
            {submittedEmail
              ? "Tautan pemulihan password telah dikirim ke email Anda"
              : "Masukkan email yang terdaftar dan kami akan mengirimkan tautan untuk mereset password Anda"}
          </p>
        </div>

        {submittedEmail ? (
          <div className="space-y-5">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center">
              <p className="text-sm text-emerald-800">
                Kami telah mengirimkan instruksi reset password ke{" "}
                <span className="font-semibold">{submittedEmail}</span>. Silakan
                periksa kotak masuk atau folder spam Anda.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={handleResend}
            >
              Kirim Ulang dengan Email Lain
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <Input
              id="email"
              label="Email"
              type="email"
              placeholder="nama@email.com"
              error={errors.email?.message}
              {...register("email", {
                required: "Email wajib diisi",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Format email tidak valid",
                },
              })}
            />

            <Button type="submit" fullWidth isLoading={isSubmitting}>
              Kirim Link Reset Password
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          Ingat password Anda?{" "}
          <Link
            to="/sign-in"
            className="font-semibold text-indigo-600 hover:text-indigo-500"
          >
            Kembali ke Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default ForgotPassword;
