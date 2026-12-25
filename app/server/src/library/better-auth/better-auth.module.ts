import { Module } from "@nestjs/common";
import { AuthModule } from "@thallesp/nestjs-better-auth";
import { auth } from "@/library/better-auth/auth.js";

@Module({
	imports: [AuthModule.forRoot({ auth })],
	exports: [AuthModule],
})
export class BetterAuthModule {}
