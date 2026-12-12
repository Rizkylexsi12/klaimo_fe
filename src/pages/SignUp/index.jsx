import { useForm } from "react-hook-form";
import { Link } from "react-router";
import Input from "../../components/Input";
import Button from "../../components/Button";

function Signup() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data) => {
    console.log("Sign up data:", data);
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 text-white font-bold text-xl mb-4 shadow-sm">
            K
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Buat Akun Baru</h1>
          <p className="text-sm text-slate-500 mt-1">
            Daftar untuk mulai menggunakan Klaimo
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <Input
            id="name"
            label="Nama Lengkap"
            type="text"
            placeholder="Masukkan nama lengkap"
            error={errors.name?.message}
            {...register("name", {
              required: "Nama lengkap wajib diisi",
              minLength: {
                value: 2,
                message: "Nama minimal 2 karakter",
              },
            })}
          />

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

          <Input
            id="password"
            label="Password"
            type="password"
            placeholder="Minimal 6 karakter"
            error={errors.password?.message}
            {...register("password", {
              required: "Password wajib diisi",
              minLength: {
                value: 6,
                message: "Password minimal 6 karakter",
              },
            })}
          />

          <Input
            id="confirmPassword"
            label="Konfirmasi Password"
            type="password"
            placeholder="Ulangi password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Konfirmasi password wajib diisi",
              validate: (value, formValues) =>
                value === formValues.password ||
                "Konfirmasi password tidak cocok",
            })}
          />

          <Button type="submit" fullWidth isLoading={isSubmitting}>
            Sign Up
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Sudah punya akun?{" "}
          <Link
            to="/sign-in"
            className="font-semibold text-indigo-600 hover:text-indigo-500"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;
