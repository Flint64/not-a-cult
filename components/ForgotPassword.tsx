"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { toast } from "sonner";
import { Controller, useForm } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Card } from "./ui/card";
import Image from "next/image";
import { passwordResetSchema } from "@/validation/user";
import { useRouter } from "next/navigation";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase/clientApp";

export function ForgotPassword() {
  const form = useForm<z.infer<typeof passwordResetSchema>>({
    resolver: zodResolver(passwordResetSchema),
    defaultValues: {
      email: "",
    },
  });

  const router = useRouter();

  async function onSubmit(values: z.infer<typeof passwordResetSchema>) {
    try {
      await sendPasswordResetEmail(auth, values.email);
      toast.success("Password Reset Email Sent");
      router.push("/login");
      form.reset();
    } catch {
      form.setError("root.serverError", {
        type: "manual",
      });
      toast.error("Error Sending Password Reset Email");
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
            Send Password Reset Email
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
