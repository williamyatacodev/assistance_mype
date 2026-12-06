const fs = require('fs');
const content = `/**
 * Notification Service - Envío de emails para alertas de asistencia
 * Usa Resend (serverless-friendly) - configurar RESEND_API_KEY en .env.local
 */

import { Resend } from "resend";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Asistencia Perú";

let resend = null;

function getResend() {
  if (!resend) {
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY no configurado en variables de entorno");
    }
    resend = new Resend(RESEND_API_KEY);
  }
  return resend;
}

export interface OutsidePunchAlertData {
  workerName: string;
  workerDni: string;
  punchType: "entry" | "lunch_start" | "lunch_end" | "exit";
  distanceMeters: number;
  branchRadiusMeters: number;
  branchName: string;
  coordinates: { lat: number; lng: number };
  timestamp: string;
  companyName?: string;
}

const PUNCH_TYPE_LABELS = {
  entry: "Entrada",
  lunch_start: "Inicio de Refrigerio",
  lunch_end: "Fin de Refrigerio",
  exit: "Salida",
};

function generateOutsidePunchEmailHtml(data) {
  const punchLabel = PUNCH_TYPE_LABELS[data.punchType];
  const formattedTime = new Date(data.timestamp).toLocaleString("es-PE", {
    timeZone: "America/Lima",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + data.coordinates.lat + "," + data.coordinates.lng;

  return \`< !DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Alerta: Marcación Fuera de Sede</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <tr>
      <td>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #fef3c7; border-radius: 12px 12px 0 0; padding: 24px;">
          <tr>
            <td style="text-align: center;">
              <div style="display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; background-color: #f59e0b; border-radius: 50%; margin-bottom: 12px;">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                  <line x1="12" y1="9" x2="12" y2="13"></line>
                  <line x1="12" y1="17" x2="12.01" y2="17"></line>
                </svg>
              </div>
              <h1 style="margin: 0; color: #92400e; font-size: 24px; font-weight: 700;">Alerta: Marcación Fuera de Sede</h1>
              <p style="margin: 8px 0 0; color: #b45309; font-size: 14px;">${APP_NAME}</p>
            </td>
          </tr>
        </table>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 0 0 12px 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
          <tr>
            <td>
              <p style="margin: 0 0 16px; color: #374151; font-size: 16px; line-height: 1.5;">
                Se ha detectado una marcación <strong>fuera del radio permitido</strong> de la sede asignada.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f9fafb; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
                <tr>
                  <td style="padding-bottom: 12px; border-bottom: 1px solid #e5e7eb;">
                    <p style="margin: 0 0 4px; color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Trabajador</p>
                    <p style="margin: 0; color: #111827; font-size: 18px; font-weight: 600;">${data.workerName}</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top: 12px;">
                    <p style="margin: 0 0 4px; color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">DNI</p>
                    <p style="margin: 0; color: #111827; font-size: 16px; font-family: monospace;">${data.workerDni}</p>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
                <tr>
                  <td style="width: 50%; padding-right: 8px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f9fafb; border-radius: 8px; padding: 16px;">
                      <tr>
                        <td>
                          <p style="margin: 0 0 4px; color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Tipo de Marcación</p>
                          <p style="margin: 0; color: #111827; font-size: 16px; font-weight: 600;">${punchLabel}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td style="width: 50%; padding-left: 8px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f9fafb; border-radius: 8px; padding: 16px;">
                      <tr>
                        <td>
                          <p style="margin: 0 0 4px; color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Fecha y Hora</p>
                          <p style="margin: 0; color: #111827; font-size: 16px; font-weight: 600;">${formattedTime}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #fef3c7; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
                <tr>
                  <td colspan="2">
                    <p style="margin: 0 0 12px; color: #92400e; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Detalles de Ubicación</p>
                  </td>
                </tr>
                <tr>
                  <td style="width: 50%; padding-right: 8px; padding-bottom: 8px;">
                    <p style="margin: 0 0 4px; color: #b45309; font-size: 12px;">Sede Asignada</p>
                    <p style="margin: 0; color: #92400e; font-size: 14px; font-weight: 600;">${data.branchName}</p>
                  </td>
                  <td style="width: 50%; padding-left: 8px; padding-bottom: 8px;">
                    <p style="margin: 0 0 4px; color: #b45309; font-size: 12px;">Radio Permitido</p>
                    <p style="margin: 0; color: #92400e; font-size: 14px; font-weight: 600;">${data.branchRadiusMeters} metros</p>
                  </td>
                </tr>
                <tr>
                  <td style="width: 50%; padding-right: 8px;">
                    <p style="margin: 0 0 4px; color: #b45309; font-size: 12px;">Distancia Registrada</p>
                    <p style="margin: 0; color: #dc2626; font-size: 18px; font-weight: 700;">${data.distanceMeters} metros</p>
                  </td>
                  <td style="width: 50%; padding-left: 8px;">
                    <p style="margin: 0 0 4px; color: #b45309; font-size: 12px;">Exceso</p>
                    <p style="margin: 0; color: #dc2626; font-size: 18px; font-weight: 700;">+${data.distanceMeters - data.branchRadiusMeters} metros</p>
                  </td>
                </tr>
                <tr>
                  <td colspan="2" style="padding-top: 12px;">
                    <p style="margin: 0 0 4px; color: #b45309; font-size: 12px;">Coordenadas GPS</p>
                    <p style="margin: 0; color: #92400e; font-size: 13px; font-family: monospace;">${data.coordinates.lat.toFixed(6)}, ${data.coordinates.lng.toFixed(6)}</p>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 24px;">
                <tr>
                  <td style="text-align: center;">
                    <a href="${mapsUrl}" target="_blank" style="display: inline-block; background-color: #f59e0b; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
                      Ver en Google Maps
                    </a>
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="text-align: center;">
                    <a href="${APP_URL}/admin/dashboard" style="display: inline-block; color: #3b82f6; text-decoration: none; font-size: 14px; font-weight: 500;">
                      Ver en Dashboard de Administración →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top: 20px; text-align: center;">
          <tr>
            <td style="color: #9ca3af; font-size: 12px; padding: 16px;">
              <p style="margin: 0 0 4px;">Este es un mensaje automático de ${APP_NAME}.</p>
              <p style="margin: 0;">No responda a este correo.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>\`;
}

function generateOutsidePunchEmailText(data) {
  const punchLabel = PUNCH_TYPE_LABELS[data.punchType];
  const formattedTime = new Date(data.timestamp).toLocaleString("es-PE", {
    timeZone: "America/Lima",
  });

  return \`ALERTA: Marcación Fuera de Sede - ${APP_NAME}

Se ha detectado una marcación fuera del radio permitido de la sede asignada.

TRABAJADOR:
  Nombre: ${data.workerName}
  DNI: ${data.workerDni}

MARCACIÓN:
  Tipo: ${punchLabel}
  Fecha y Hora: ${formattedTime}

UBICACIÓN:
  Sede Asignada: ${data.branchName}
  Radio Permitido: ${data.branchRadiusMeters} metros
  Distancia Registrada: ${data.distanceMeters} metros
  Exceso: +${data.distanceMeters - data.branchRadiusMeters} metros
  Coordenadas GPS: ${data.coordinates.lat.toFixed(6)}, ${data.coordinates.lng.toFixed(6)}
  Ver en Google Maps: https://www.google.com/maps/search/?api=1&query=${data.coordinates.lat},${data.coordinates.lng}

ACCESO AL DASHBOARD:
  ${APP_URL}/admin/dashboard

---
Este es un mensaje automático de ${APP_NAME}. No responda a este correo.\`;
}

const sendOutsidePunchAlert = async function(data, adminEmails) {
  if (!adminEmails.length) {
    console.warn("[Notifications] No hay emails de administradores para notificar");
    return { success: true, error: "No recipients" };
  }

  if (!RESEND_API_KEY) {
    console.warn("[Notifications] RESEND_API_KEY no configurado, saltando envío");
    if (process.env.NODE_ENV === "development") {
      console.log("[Notifications] [DEV] Email que se enviaría:", {
        to: adminEmails,
        subject: "⚠️ Alerta: " + data.workerName + " marcó " + PUNCH_TYPE_LABELS[data.punchType] + " FUERA DE SEDE",
      });
      return { success: true };
    }
    return { success: false, error: "RESEND_API_KEY not configured" };
  }

  try {
    const resendClient = getResend();

    const subject = "⚠️ Alerta: " + data.workerName + " marcó " + PUNCH_TYPE_LABELS[data.punchType] + " FUERA DE SEDE";

    const html = generateOutsidePunchEmailHtml(data);
    const text = generateOutsidePunchEmailText(data);

    const result = await resendClient.emails.send({
      from: APP_NAME + " <noreply@" + (process.env.RESEND_DOMAIN || "localhost") + ">",
      to: adminEmails,
      subject,
      html,
      text,
    });

    if (result.error) {
      console.error("[Notifications] Error enviando email:", result.error);
      return { success: false, error: result.error.message };
    }

    console.log("[Notifications] Email enviado exitosamente:", result.data?.id);
    return { success: true, ids: [result.data?.id].filter(Boolean) };

  } catch (error) {
    console.error("[Notifications] Excepción enviando email:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export { sendOutsidePunchAlert };

export const getAdminEmailsForCompany = async function(supabase, companyId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email:auth.users!inner(email)")
    .eq("company_id", companyId)
    .eq("role", "admin")
    .eq("status", "active");

  if (error) {
    console.error("[Notifications] Error obteniendo admins:", error);
    return [];
  }

  const emails = data
    ?.map((p) => p.email?.email)
    .filter(Boolean) || [];

  return emails;
};

export { RESEND_API_KEY, APP_URL, APP_NAME };
`;

fs.writeFileSync('D:\\\\Proyectos\\\\Git\\\\assistance_mype\\\\src\\\\lib\\\\notifications.ts', content);
console.log('Wrote notifications.ts');