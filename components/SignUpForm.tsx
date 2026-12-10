"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { toast } from "sonner";
import {
  createUserWithEmailAndPassword,
  signInWithGoogle,
} from "@/lib/firebase/actions";
import { Controller, useForm } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Card } from "./ui/card";
import Image from "next/image";
import { credentialsSignUpSchema } from "@/validation/user";
import { useRouter } from "next/navigation";

export function SignUpForm() {
  const form = useForm<z.infer<typeof credentialsSignUpSchema>>({
    resolver: zodResolver(credentialsSignUpSchema),
    defaultValues: {
      email: "",
      password: "",
      confirm: "",
    },
  });

  const router = useRouter();

  async function onSubmit(values: z.infer<typeof credentialsSignUpSchema>) {
    try {
      await createUserWithEmailAndPassword(values.email, values.password);
      form.reset();
      router.push("/");
    } catch {
      form.setError("root.serverError", {
        type: "manual",
        message: "Invalid email or password",
      });
    }
  }

  return (
    <Card className="space-y-6 border-3 border-white rounded-tl-xl rounded-br-xl rounded-tr-none rounded-bl-none bg-primary text-white p-6 w-110">
      <div className="flex justify-center m-0 p-0">
        <Image
          className="m-0 p-0 flex"
          src="/images/not_a_cult.jpg"
          alt={""}
          height={"100"}
          width={"100"}
        />
      </div>
      <div className="flex justify-center">
        <Button
          variant="outline"
          className="w-full"
          onClick={() =>
            signInWithGoogle()
              .then(() => {
                form.reset();
                router.push("/");
                toast.success("Account Created");
              })
              .catch((e) => toast.error(String(e?.code ?? e?.message ?? e)))
          }
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Sign up with Google
        </Button>
      </div>
      <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
        <span className="relative z-10 bg-primary px-2 text-muted-foreground">
          Or create an account
        </span>
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Controller
          control={form.control}
          name="email"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Email</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="email"
                autoComplete="email"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="password"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Password</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="password"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="confirm"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Confirm Password</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="password"
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {form.formState.errors.root?.serverError && (
          <p className="text-destructive text-sm mt-1">
            {form.formState.errors.root?.serverError.message}
          </p>
        )}

        <div className="flex justify-center flex-col items-center">
          <Button
            variant="outline"
            type="submit"
            className="w-fit"
            disabled={form.formState.isSubmitting}
          >
            Create Account
          </Button>
          <div className="mt-4 text-center text-sm">
            <Link href="/login" className="underline underline-offset-4">
              Back to sign in
            </Link>
          </div>
        </div>
      </form>
    </Card>
  );
}
