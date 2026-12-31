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
import { SocialSignInButton } from "../_components/SocialSignInButton";
import { useGoogleSignIn, useSignIn } from "../_hooks/sign-in/hook-client";
import { type SignInValues, signInResolver } from "../_schema/sign-in";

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

export function SignInSection() {
	const router = useRouter();
	const [showPassword, setShowPassword] = useState(false);
	const signInMutation = useSignIn();
	const googleMutation = useGoogleSignIn();

	const {
		register,
		handleSubmit,
		control,
		formState: { errors },
	} = useForm<SignInValues>({
		resolver: signInResolver,
		defaultValues: {
			email: "",
			password: "",
			rememberMe: false,
		},
		mode: "onTouched",
	});

	const onSubmit = (values: SignInValues) => {
		signInMutation.mutate(values, {
			onSuccess: () => {
				router.push("/dashboard");
				router.refresh();
			},
		});
	};

	const isSubmitting = signInMutation.isPending;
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
					<p className="type-body-sm text-on-surface-muted">Welcome back</p>
					<h1 className="mt-2 type-headline-lg text-balance">
						Sign in to Study Planner
					</h1>
					<p className="mt-3 type-body-sm text-on-surface-muted">
						Pick up where you left off and stay on track with your study blocks.
					</p>

					{signInMutation.isError ? (
						<p
							role="alert"
							className="mt-6 rounded-md border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 type-body-sm text-destructive"
						>
							{signInMutation.error.message}
						</p>
					) : null}

					<form
						onSubmit={handleSubmit(onSubmit)}
						noValidate
						className="mt-7 space-y-5"
					>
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
									autoComplete="current-password"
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

						<div className="flex items-center justify-between gap-4">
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
							<Link
								href="/forgot-password"
								className={cn(
									"rounded-sm type-body-sm font-medium text-primary transition-colors duration-150 hover:text-primary-hover hover:underline",
									focusRing,
								)}
							>
								Forgot password?
							</Link>
						</div>

						<Button
							type="submit"
							disabled={isSubmitting}
							className="h-11 w-full rounded-md px-4 text-sm font-semibold hover:bg-primary-hover"
						>
							{isSubmitting ? (
								<>
									<Spinner />
									Signing in…
								</>
							) : (
								"Sign in"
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
							<SocialSignInButton
								key={provider.id}
								label={provider.label}
								disabled={isSocialDisabled}
								onClick={() => googleMutation.mutate()}
							/>
						))}
					</div>

					<p className="mt-7 text-center type-body-sm text-on-surface-muted">
						New to Study Planner?{" "}
						<Link
							href="/sign-up"
							className={cn(
								"rounded-sm font-semibold text-primary transition-colors duration-150 hover:text-primary-hover hover:underline",
								focusRing,
							)}
						>
							Create an account
						</Link>
					</p>
				</div>
			</div>
		</section>
	);
}
