export async function GET() {
	const keys = ["NODE_ENV", "NEXT_PUBLIC_API_URL"] as const;
	const values = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
	console.log("next route env:", values);
	return Response.json({ ok: keys.every((key) => !!process.env[key]), values });
}
