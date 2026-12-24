import "server-only";

import { cache } from "react";
import { auth } from "@/auth";

export const getAuthSession = cache(async () => auth());
