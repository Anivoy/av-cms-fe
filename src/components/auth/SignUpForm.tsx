import { useState } from "react";
import { Link } from "react-router";

import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import { EyeCloseIcon, EyeIcon } from "../../icons";

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useSignUp } from "@/hooks/useAuth";
import { SignUpFormData, signUpSchema } from "@/schemas/authSchema";

export default function SignUpForm() {
  const [show, setShow] = useState({
    password: false,
    confirmPassword: false
  });

  const signUpMutation = useSignUp();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = (data: SignUpFormData) => {
    signUpMutation.mutate(data);
  };

  return (
    <div className="flex flex-col flex-1 w-full overflow-y-auto lg:w-1/2 no-scrollbar">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Sign Up
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your email address and password to sign up!
            </p>
          </div>
          <div>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="space-y-5">
                {/* <!-- Display Name --> */}
                <div>
                  <Label>
                    Display Name<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="text"
                    id="displayName"
                    placeholder="Enter your display name"
                    {...register('displayName')}
                    error={!!errors.displayName}
                    hint={errors.displayName?.message || ""}
                  />
                </div>
                {/* <!-- Email --> */}
                <div>
                  <Label>
                    Email Address<span className="text-error-500">*</span>
                  </Label>
                  <Input
                    type="email"
                    id="email"
                    placeholder="Enter your email address"
                    {...register("email")}
                    error={!!errors.email}
                    hint={errors.email?.message || ""}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  {/* <!-- Password --> */}
                  <div>
                    <Label>
                      Password<span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type={show.password ? "text" : "password"}
                      placeholder="Enter your password"
                      {...register('password')}
                      error={!!errors.password}
                      hint={errors.password?.message || ""}
                      endAdornment={
                        <span
                          onClick={() => setShow((prev) => ({ ...prev, password: !prev.password }))}
                          className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                        >
                          {show.password ? (
                            <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                          ) : (
                            <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                          )}
                        </span>
                      }
                    />
                  </div>

                  {/* <!-- Confirm Password --> */}
                  <div>
                    <Label>
                      Confirm Password<span className="text-error-500">*</span>
                    </Label>
                    <Input
                      placeholder="Confirm your password"
                      type={show.confirmPassword ? "text" : "password"}
                      {...register("confirmPassword")}
                      error={!!errors.confirmPassword}
                      hint={errors.confirmPassword?.message || ""}
                      endAdornment={
                        <span
                          onClick={() => setShow((prev) => ({ ...prev, confirmPassword: !prev.confirmPassword }))}
                          className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                        >
                          {show.confirmPassword ? (
                            <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                          ) : (
                            <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                          )}
                        </span>
                      }
                    />
                  </div>
                </div>

                {signUpMutation.error && (
                  <p className="text-sm mb-2 text-red-500">
                    {signUpMutation.error?.response?.data?.message || 'Sign up failed'}
                  </p>
                )}

                {/* <!-- Button --> */}
                <div className="pt-4">
                  <Button
                    className="w-full"
                    size="sm"
                    type="submit"
                    disabled={signUpMutation.isPending}
                  >
                    Sign Up
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                Already have an account? {""}
                <Link
                  to="/signin"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
