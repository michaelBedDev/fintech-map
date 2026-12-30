import { vi } from "vitest";

// Ningún test inicia sesión de verdad.
vi.mock("@clerk/react", () => ({ getToken: vi.fn(async () => "token") }));
