import { useState } from "react";
import { useForm } from "react-hook-form";
import ErrorMessage from "../../utils/ErrorMessage";
import { toast } from "react-toastify";
import { createAccount, loginUser } from "../../conecctions/auth/apiAuth";
import { useNavigate } from "react-router";

export default function Auth() {
  const [isSignup, setIsSignup] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const navigate = useNavigate();

  const onSubmit = async (data) => {
    if (isSignup) {
      const sendData = {
        email: data.email,
        username: data.name,
        lastName: data.last_name,
        password: data.password,
        roles: "USER",
      };

      try {
        const response = await createAccount(sendData);

        const { data } = response;

        if (response.status === 200 || response.status === 201) {
          toast.success("Account created successfully");
          localStorage.setItem("AUTH_TOKEN", data.token);
          navigate("/home", { replace: true });
        }
      } catch (error) {
        console.log(error);
        toast.error(error.response?.data?.message || "Error creating account");
      }
    } else {
      const loginData = {
        email: data.email,
        password: data.password,
      };

      try {
        const response = await loginUser(loginData);
        console.log(response.status);
        if (response.status === 200 || response.status === 201) {
          toast.success("Welcome to the library !");
          localStorage.setItem("AUTH_TOKEN", response.data.token);
          navigate("/home", { replace: true });
        }
      } catch (error) {
        if (error.response) {
          const status = error.response.status;
          const message = error.response.data?.message || "Error inesperado";

          console.log("Status:", status);
          console.log("Mensaje:", message);

          toast.error(message);
        } else {
          console.error("Error inesperado:", error);
          toast.error("Error de conexión con el servidor");
        }
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* MOBILE IMAGE */}
        <div className="md:hidden h-40 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
            className="w-full h-full object-cover"
          />
        </div>

        {/* DESKTOP LAYOUT */}
        <div className="flex flex-col md:flex-row">
          {/* IMAGE */}
          <div className="hidden md:block md:w-1/2 h-[520px]">
            <img
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
              className="w-full h-full object-cover"
            />
          </div>

          {/* FORM */}
          <div className="md:w-1/2 p-10 flex flex-col justify-center min-h-[520px]">
            <h2 className="text-3xl font-bold mb-6 text-center">
              {isSignup ? "Create Account" : "Welcome Back"}
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {isSignup && (
                <>
                  <input
                    placeholder="Name"
                    className={`border p-3 rounded-lg w-full ${errors.name ? "border-red-500 border-2" : ""}`}
                    {...register("name", { required: isSignup })}
                  />

                  {errors.name && <ErrorMessage>Name is required</ErrorMessage>}

                  <input
                    placeholder="Last name"
                    className={`border p-3 rounded-lg w-full ${errors.last_name ? "border-red-500 border-2" : ""}`}
                    {...register("last_name", { required: isSignup })}
                  />

                  {errors.last_name && (
                    <ErrorMessage>Last name is required</ErrorMessage>
                  )}
                </>
              )}

              <input
                type="email"
                placeholder="Email"
                className={`border p-3 rounded-lg w-full ${errors.email ? "border-red-500 border-2" : ""}`}
                {...register("email", { required: true })}
              />

              {errors.email && <ErrorMessage>Email is required</ErrorMessage>}

              <input
                type="password"
                placeholder="Password"
                className={`border p-3 rounded-lg w-full ${errors.password ? "border-red-500 border-2" : ""}`}
                {...register("password", {
                  required: true,
                  minLength: 6,
                })}
              />

              {errors.password && (
                <ErrorMessage>
                  Password must be at least 6 characters
                </ErrorMessage>
              )}

              {isSignup && (
                <input
                  type="password"
                  placeholder="Repeat password"
                  className={`border p-3 rounded-lg w-full ${errors.repeat ? "border-red-500 border-2" : ""}`}
                  {...register("repeat", {
                    required: true,
                    validate: (val) => {
                      if (watch("password") !== val) {
                        return "Passwords do not match";
                      }
                    },
                  })}
                />
              )}

              {errors.repeat && (
                <ErrorMessage>{errors.repeat.message}</ErrorMessage>
              )}

              <button
                className={`w-full p-3 rounded-lg text-white font-semibold transition
                ${
                  isSignup
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {isSignup ? "Create Account" : "Login"}
              </button>
            </form>

            <p className="text-center mt-6 text-sm">
              {isSignup ? "Already have an account?" : "Don't have an account?"}

              <span
                onClick={() => setIsSignup(!isSignup)}
                className="text-blue-600 ml-2 cursor-pointer font-semibold"
              >
                {isSignup ? "Login" : "Sign Up"}
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
