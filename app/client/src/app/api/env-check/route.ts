export async function GET() {
	const keys = [
		"NODE_ENV",
		"PORT",
		"DEBUG",
		"BASE_URL",
		"BETTER_AUTH_SECRET",
		"BETTER_AUTH_URL",
		"DB_URL",
		"GOOGLE_SECRET",
		"GOOGLE_ID",
		"NEXT_PUBLIC_API_URL",
	] as const;
	const values = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
	console.log("next route env:", values);
	return Response.json({ ok: keys.every((key) => !!process.env[key]), values });
}
