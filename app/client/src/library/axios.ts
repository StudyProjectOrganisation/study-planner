import axios from "axios";
import { env } from "@/config/config";

export const api = axios.create({
	baseURL: env.apiUrl,
});
