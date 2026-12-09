import { z } from "zod";

export const credentialsSignUpSchema = z
  .object({
    email: z.email().min(1, "Email is required"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long")
      .max(64, "Password must be at most 64 characters long")
      .refine(
        (val) => {
          // Ensure password contains at least one number and one letter
          const hasNumber = /\d/.test(val);
          const hasLetter = /[a-zA-Z]/.test(val);
          return hasNumber && hasLetter;
        },
        {
          message: "Password must contain at least one letter and one number",
        },
      ),
    confirm: z
      .string()
      .min(8, "Password must be at least 8 characters long")
      .max(64, "Password must be at most 64 characters long")
      .refine(
        (val) => {
          // Ensure password contains at least one number and one letter
          const hasNumber = /\d/.test(val);
          const hasLetter = /[a-zA-Z]/.test(val);
          return hasNumber && hasLetter;
        },
        {
          message: "Password must contain at least one letter and one number",
        },
      ),
  })
  .refine((data) => data.password === data.confirm, {
    error: "Passwords don't match",
    path: ["confirm"], // path of error
  });

export const credentialsSignInSchema = z.object({
  email: z.email().min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

export const passwordResetSchema = z.object({
  email: z.email().min(1, "Email is required"),
});
