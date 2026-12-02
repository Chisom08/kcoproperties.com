import type { Express, Request, Response } from "express";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { getDb } from "../../db";
import {
  rentalApplications,
  coApplicants,
  vehicles,
  RENTAL_APPLICATION_STATUS_VALUES,
} from "../../../drizzle/schema";
import type { RentalApplicationWorkflowStatus } from "../../../drizzle/schema";

function getConfiguredSecret(): string | undefined {
  const s =
    process.env.RENTAL_EXPORT_API_SECRET?.trim() ||
    process.env.KCO_PROPERTIES_API_SECRET?.trim() ||
    process.env.API_SECRET_KEY?.trim();
  return s || undefined;
}

function authorizeExport(req: Request): boolean {
  const expected = getConfiguredSecret();
  if (!expected) return false;

  const raw = req.headers.authorization?.trim();
  if (!raw) return false;

  // Accept either:
  // - `Authorization: <secret>`
  // - `Authorization: Bearer <secret>` (whitespace after Bearer can be space/tab/etc)
  const provided = raw.replace(/^bearer\s+/i, "").trim();

  if (provided.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
  } catch {
    return false;
  }
}

function sanitizeApplicationRow(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...row };
  delete out.passwordHash;
  delete out.resumeToken;
  delete out.resumeTokenExpiresAt;
  const sn = out.signatureName;
  if (typeof sn === "string" && sn.startsWith("__pwdhash__")) {
    out.signatureName = null;
  }
  return out;
}

type PlaxListItem = { property_id: string; property_name: string; status?: string };
const PLAX_LIST_DEFAULT_URL = "https://plaxweb.com/api-properties-list.php";

async function fetchPlaxPropertyNameMap(): Promise<Map<string, string>> {
  const secret = process.env.KCO_PROPERTIES_API_SECRET ?? process.env.API_SECRET_KEY;
  if (!secret?.trim()) {
    throw new Error("Plax export requires KCO_PROPERTIES_API_SECRET (or API_SECRET_KEY).");
  }

  const url = process.env.PLAX_PROPERTIES_LIST_URL?.trim() || PLAX_LIST_DEFAULT_URL;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: secret,
      Accept: "application/json",
    },
  });

  const raw: unknown = await res.json().catch(() => null);

  const parse = (body: unknown): PlaxListItem[] | null => {
    if (!body || typeof body !== "object") return null;
    const o = body as { status?: string; data?: unknown; message?: string };
    if (!Array.isArray(o.data)) return null;
    return o.data.filter(
      (row): row is PlaxListItem =>
        !!row &&
        typeof row === "object" &&
        typeof (row as PlaxListItem).property_id === "string" &&
        typeof (row as PlaxListItem).property_name === "string"
    );
  };

  const list = parse(raw);
  if (!list) return new Map();

  const map = new Map<string, string>();
  for (const p of list) {
    map.set(p.property_id, p.property_name);
  }
  return map;
}

const RENTAL_STATUS_SET = new Set<string>(RENTAL_APPLICATION_STATUS_VALUES);

function isRentalWorkflowStatus(s: unknown): s is RentalApplicationWorkflowStatus {
  return typeof s === "string" && RENTAL_STATUS_SET.has(s);
}

/**
 * Server-to-server: all rental applications (every status) in one response.
 * Auth: Authorization header = secret (optional "Bearer " prefix).
 * Secrets tried: RENTAL_EXPORT_API_SECRET, then KCO_PROPERTIES_API_SECRET, then API_SECRET_KEY.
 */
export function registerRentalExportRoute(app: Express) {
  app.get("/api/integration/rental-submitted-export", async (req: Request, res: Response) => {
    if (!getConfiguredSecret()) {
      return res.status(503).json({ error: "Export API not configured" });
    }
    if (!authorizeExport(req)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const db = await getDb();
    if (!db) {
      return res.status(503).json({ error: "Database unavailable" });
    }

    try {
      const apps = await db
        .select({
          id: rentalApplications.id,
          status: rentalApplications.status,
          plaxPropertyId: rentalApplications.plaxPropertyId,
          propertyAddress: rentalApplications.propertyAddress,
          firstName: rentalApplications.firstName,
          lastName: rentalApplications.lastName,
          email: rentalApplications.email,
        })
        .from(rentalApplications);

      const plaxIds = apps
        .map((a) => a.plaxPropertyId)
        .filter((v): v is string => typeof v === "string" && v.trim().length > 0);

      let propertyNameByPlaxId = new Map<string, string>();
      if (plaxIds.length > 0) {
        try {
          propertyNameByPlaxId = await fetchPlaxPropertyNameMap();
        } catch {
          // Export should still succeed even if Plax lookup fails.
          propertyNameByPlaxId = new Map();
        }
      }

      const items = apps.map((app) => {
        const applicantName = `${app.firstName || ""} ${app.lastName || ""}`.trim();
        const propertyId = app.plaxPropertyId;
        const propertyName =
          (typeof propertyId === "string" && propertyNameByPlaxId.get(propertyId)) ||
          app.propertyAddress ||
          null;

        return {
          applicationId: app.id,
          applicantName,
          email: app.email ?? "",
          propertyId,
          propertyName,
          status: app.status,
        };
      });

      return res.json({
        count: items.length,
        applications: items,
      });
    } catch (e) {
      console.error("[rental-submitted-export]", e);
      return res.status(500).json({ error: "Export failed" });
    }
  });

  /**
   * Server-to-server: update rental application status by id.
   * Auth: Authorization header = secret (optional "Bearer " prefix).
   * Body JSON: { "applicationId": number, "status": "pending" | "under_review" | "onboarding" | "approved" | "rejected" }
   */
  app.post("/api/integration/rental-application-status", async (req: Request, res: Response) => {
    if (!getConfiguredSecret()) {
      return res.status(503).json({ error: "Export API not configured" });
    }
    if (!authorizeExport(req)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const body = req.body as { applicationId?: unknown; status?: unknown };
    const applicationId = Number(body?.applicationId);
    if (!Number.isFinite(applicationId) || !Number.isInteger(applicationId) || applicationId < 1) {
      return res.status(400).json({ error: "Invalid applicationId" });
    }
    if (!isRentalWorkflowStatus(body?.status)) {
      return res.status(400).json({
        error: "Invalid status",
        allowed: [...RENTAL_APPLICATION_STATUS_VALUES],
      });
    }

    const db = await getDb();
    if (!db) {
      return res.status(503).json({ error: "Database unavailable" });
    }

    try {
      const existing = await db
        .select({ id: rentalApplications.id })
        .from(rentalApplications)
        .where(eq(rentalApplications.id, applicationId))
        .limit(1);

      if (existing.length === 0) {
        return res.status(404).json({ error: "Application not found" });
      }

      await db
        .update(rentalApplications)
        .set({ status: body.status })
        .where(eq(rentalApplications.id, applicationId));

      const [updated] = await db
        .select({ id: rentalApplications.id, status: rentalApplications.status })
        .from(rentalApplications)
        .where(eq(rentalApplications.id, applicationId))
        .limit(1);

      return res.json({
        success: true,
        applicationId: updated?.id ?? applicationId,
        status: updated?.status ?? body.status,
      });
    } catch (e) {
      console.error("[rental-application-status]", e);
      return res.status(500).json({ error: "Update failed" });
    }
  });

  /**
   * Server-to-server: list all rental signup users.
   * Auth: Authorization header = secret (optional "Bearer " prefix).
   */
  app.get("/api/integration/rental-signup-users", async (req: Request, res: Response) => {
    if (!getConfiguredSecret()) {
      return res.status(503).json({ error: "Export API not configured" });
    }
    if (!authorizeExport(req)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const db = await getDb();
    if (!db) {
      return res.status(503).json({ error: "Database unavailable" });
    }

    try {
      const apps = await db
        .select({
          id: rentalApplications.id,
          status: rentalApplications.status,
          currentStep: rentalApplications.currentStep,
          firstName: rentalApplications.firstName,
          lastName: rentalApplications.lastName,
          email: rentalApplications.email,
          propertyAddress: rentalApplications.propertyAddress,
          plaxPropertyId: rentalApplications.plaxPropertyId,
          paymentStatus: rentalApplications.paymentStatus,
          paymentAmount: rentalApplications.paymentAmount,
          createdAt: rentalApplications.createdAt,
          submittedAt: rentalApplications.submittedAt,
        })
        .from(rentalApplications);

      const users = apps.map((a) => {
        const applicantName = `${a.firstName || ""} ${a.lastName || ""}`.trim();
        return {
          applicationId: a.id,
          applicantName,
          email: a.email ?? "",
          status: a.status,
          currentStep: a.currentStep || 1,
          propertyId: a.plaxPropertyId,
          propertyAddress: a.propertyAddress,
          paymentStatus: a.paymentStatus || "unpaid",
          paymentAmount: a.paymentAmount ?? null,
          createdAt: a.createdAt,
          submittedAt: a.submittedAt ?? null,
        };
      });

      return res.json({
        count: users.length,
        users,
      });
    } catch (e) {
      console.error("[rental-signup-users]", e);
      return res.status(500).json({ error: "Request failed" });
    }
  });

  /**
   * Server-to-server: full submitted rental application detail by id.
   * Auth: Authorization header = secret (optional "Bearer " prefix).
   * Secrets tried: RENTAL_EXPORT_API_SECRET, then KCO_PROPERTIES_API_SECRET, then API_SECRET_KEY.
   */
  app.get(
    "/api/integration/rental-submitted-export/:applicationId",
    async (req: Request, res: Response) => {
      if (!getConfiguredSecret()) {
        return res.status(503).json({ error: "Export API not configured" });
      }
      if (!authorizeExport(req)) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const applicationIdRaw = req.params.applicationId;
      const applicationId = Number(applicationIdRaw);
      if (!Number.isFinite(applicationId) || !Number.isInteger(applicationId)) {
        return res.status(400).json({ error: "Invalid applicationId" });
      }

      const db = await getDb();
      if (!db) {
        return res.status(503).json({ error: "Database unavailable" });
      }

      try {
        const [appRow] = await db
          .select()
          .from(rentalApplications)
          .where(eq(rentalApplications.id, applicationId))
          .limit(1);

        if (!appRow) {
          return res.status(404).json({ error: "Application not found" });
        }

        // Co-applicants + vehicles are separate tables.
        const [coApps, vehicleList] = await Promise.all([
          db.select().from(coApplicants).where(eq(coApplicants.applicationId, applicationId)),
          db.select().from(vehicles).where(eq(vehicles.applicationId, applicationId)),
        ]);

        const applicantName = `${appRow.firstName || ""} ${appRow.lastName || ""}`.trim();

        // Resolve Plax property name when possible; fall back to stored propertyAddress.
        const propertyId = appRow.plaxPropertyId;
        let propertyName: string | null = appRow.propertyAddress ?? null;
        if (typeof propertyId === "string" && propertyId.trim().length > 0) {
          try {
            const map = await fetchPlaxPropertyNameMap();
            propertyName = map.get(propertyId) ?? propertyName;
          } catch {
            // Keep fallback value.
          }
        }

        return res.json({
          applicationId: appRow.id,
          applicantName,
          status: appRow.status,
          propertyId,
          propertyName,
          application: sanitizeApplicationRow(appRow as Record<string, unknown>),
          coApplicants: coApps,
          vehicles: vehicleList,
        });
      } catch (e) {
        console.error("[rental-submitted-export detail]", e);
        return res.status(500).json({ error: "Export failed" });
      }
    }
  );
}
