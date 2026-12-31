"use client";

import { BookOpenCheck, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";
import { SocialSignUpButton } from "../_components/SocialSignUpButton";
import { useGoogleSignUp, useSignUp } from "../_hooks/sign-up/hook-client";
import { type SignUpValues, signUpResolver } from "../_schema/sign-up";

const focusRing =
	"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const inputClasses =
	"h-11 rounded-md px-3.5 text-sm text-on-surface placeholder:text-on-surface-subtle md:text-sm";

const socialProviders = [
	{
		id: "google",
		label: "Continue with Google",
	},
] as const;

export function SignUpSection() {
	const router = useRouter();
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	const signUpMutation = useSignUp();
	const googleMutation = useGoogleSignUp();

	const {
		register,
		handleSubmit,
		control,
		formState: { errors },
	} = useForm<SignUpValues>({
		resolver: signUpResolver,
		defaultValues: {
			name: "",
			email: "",
			password: "",
			confirmPassword: "",
			rememberMe: false,
		},
		mode: "onTouched",
	});

	const onSubmit = (values: SignUpValues) => {
		signUpMutation.mutate(
			{
				name: values.name,
				email: values.email,
				password: values.password,
				rememberMe: values.rememberMe,
			},
			{
				onSuccess: () => {
					router.push("/dashboard");
					router.refresh();
				},
			},
		);
	};

	const isSubmitting = signUpMutation.isPending;
	const isSocialDisabled = googleMutation.isPending;

	return (
		<section className="flex flex-col bg-background px-5 py-6 text-on-surface sm:px-10 lg:px-12">
			<header>
				<Link
					href="/"
					className={cn(
						"group inline-flex items-center gap-2.5 rounded-md",
						focusRing,
					)}
				>
					<span className="flex size-8 items-center justify-center rounded-md bg-primary text-on-primary transition-colors duration-150 group-hover:bg-primary-hover">
						<BookOpenCheck
							aria-hidden="true"
							className="size-[18px]"
							strokeWidth={2}
						/>
					</span>
					<span className="font-heading text-[18px] font-semibold tracking-[-0.01em]">
						Study Planner
					</span>
				</Link>
			</header>

			<div className="flex flex-1 items-center justify-center py-12">
				<div className="w-full max-w-[400px]">
					<p className="type-body-sm text-on-surface-muted">Get started</p>
					<h1 className="mt-2 type-headline-lg text-balance">
						Create your account
					</h1>
					<p className="mt-3 type-body-sm text-on-surface-muted">
						Start building a study plan that fits your week.
					</p>

					{signUpMutation.isError ? (
						<p
							role="alert"
							className="mt-6 rounded-md border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 type-body-sm text-destructive"
						>
							{signUpMutation.error.message}
						</p>
					) : null}

					<form
						onSubmit={handleSubmit(onSubmit)}
						noValidate
						className="mt-7 space-y-5"
					>
						<div>
							<label htmlFor="name" className="type-label-sm text-on-surface">
								Name
							</label>
							<Input
								id="name"
								type="text"
								autoComplete="name"
								placeholder="Your full name"
								aria-invalid={errors.name ? true : undefined}
								aria-describedby={errors.name ? "name-error" : undefined}
								className={cn(inputClasses, "mt-2")}
								{...register("name")}
							/>
							{errors.name ? (
								<p
									id="name-error"
									className="mt-2 type-body-sm text-destructive"
								>
									{errors.name.message}
								</p>
							) : null}
						</div>

						<div>
							<label htmlFor="email" className="type-label-sm text-on-surface">
								E-mail
							</label>
							<Input
								id="email"
								type="email"
								autoComplete="email"
								inputMode="email"
								placeholder="you@example.com"
								aria-invalid={errors.email ? true : undefined}
								aria-describedby={errors.email ? "email-error" : undefined}
								className={cn(inputClasses, "mt-2")}
								{...register("email")}
							/>
							{errors.email ? (
								<p
									id="email-error"
									className="mt-2 type-body-sm text-destructive"
								>
									{errors.email.message}
								</p>
							) : null}
						</div>

						<div>
							<label
								htmlFor="password"
								className="type-label-sm text-on-surface"
							>
								Password
							</label>
							<div className="relative mt-2">
								<Input
									id="password"
									type={showPassword ? "text" : "password"}
									autoComplete="new-password"
									placeholder="••••••••"
									aria-invalid={errors.password ? true : undefined}
									aria-describedby={
										errors.password ? "password-error" : undefined
									}
									className={cn(inputClasses, "pr-11")}
									{...register("password")}
								/>
								<button
									type="button"
									aria-label={showPassword ? "Hide password" : "Show password"}
									aria-pressed={showPassword}
									onClick={() => setShowPassword((current) => !current)}
									className={cn(
										"absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-on-surface-subtle transition-colors duration-150 hover:text-on-surface",
										focusRing,
									)}
								>
									{showPassword ? (
										<EyeOff aria-hidden="true" className="size-[18px]" />
									) : (
										<Eye aria-hidden="true" className="size-[18px]" />
									)}
								</button>
							</div>
							{errors.password ? (
								<p
									id="password-error"
									className="mt-2 type-body-sm text-destructive"
								>
									{errors.password.message}
								</p>
							) : null}
						</div>

						<div>
							<label
								htmlFor="confirm-password"
								className="type-label-sm text-on-surface"
							>
								Confirm password
							</label>
							<div className="relative mt-2">
								<Input
									id="confirm-password"
									type={showConfirmPassword ? "text" : "password"}
									autoComplete="new-password"
									placeholder="••••••••"
									aria-invalid={errors.confirmPassword ? true : undefined}
									aria-describedby={
										errors.confirmPassword
											? "confirm-password-error"
											: undefined
									}
									className={cn(inputClasses, "pr-11")}
									{...register("confirmPassword")}
								/>
								<button
									type="button"
									aria-label={
										showConfirmPassword
											? "Hide confirm password"
											: "Show confirm password"
									}
									aria-pressed={showConfirmPassword}
									onClick={() => setShowConfirmPassword((current) => !current)}
									className={cn(
										"absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-on-surface-subtle transition-colors duration-150 hover:text-on-surface",
										focusRing,
									)}
								>
									{showConfirmPassword ? (
										<EyeOff aria-hidden="true" className="size-[18px]" />
									) : (
										<Eye aria-hidden="true" className="size-[18px]" />
									)}
								</button>
							</div>
							{errors.confirmPassword ? (
								<p
									id="confirm-password-error"
									className="mt-2 type-body-sm text-destructive"
								>
									{errors.confirmPassword.message}
								</p>
							) : null}
						</div>

						<div className="flex items-center gap-2.5">
							<Controller
								control={control}
								name="rememberMe"
								render={({ field }) => (
									<Checkbox
										id="remember-me"
										checked={field.value}
										onCheckedChange={(checked) => field.onChange(checked)}
									/>
								)}
							/>
							<label
								htmlFor="remember-me"
								className="cursor-pointer type-body-sm text-on-surface-muted"
							>
								Remember me
							</label>
						</div>

						<Button
							type="submit"
							disabled={isSubmitting}
							className="h-11 w-full rounded-md px-4 text-sm font-semibold hover:bg-primary-hover"
						>
							{isSubmitting ? (
								<>
									<Spinner />
									Creating account…
								</>
							) : (
								"Create account"
							)}
						</Button>
					</form>

					<div aria-hidden="true" className="my-6 flex items-center gap-3">
						<span className="h-px flex-1 bg-outline" />
						<span className="type-caption text-on-surface-muted">
							or continue with
						</span>
						<span className="h-px flex-1 bg-outline" />
					</div>

					<div className="flex gap-3">
						{socialProviders.map((provider) => (
							<SocialSignUpButton
								key={provider.id}
								label={provider.label}
								disabled={isSocialDisabled}
								onClick={() => googleMutation.mutate()}
							/>
						))}
					</div>

					<p className="mt-7 text-center type-body-sm text-on-surface-muted">
						Already have an account?{" "}
						<Link
							href="/sign-in"
							className={cn(
								"rounded-sm font-semibold text-primary transition-colors duration-150 hover:text-primary-hover hover:underline",
								focusRing,
							)}
						>
							Sign in
						</Link>
					</p>
				</div>
			</div>
		</section>
	);
}
