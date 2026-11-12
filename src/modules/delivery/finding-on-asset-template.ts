/**
 * Built-in HTML for `finding.created` when a department has not stored an override.
 * Kept in sync with `docs/email-templates/02-asset-finding.html`.
 */
export const FINDING_ON_ASSET_SUBJECT = '[{{departmentName}}] {{title}}';

export const FINDING_ON_ASSET_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<title>{{departmentName}} — Finding on asset</title>
</head>
<body style="margin:0;padding:0;background:#eef2f8;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eef2f8;padding:28px 12px;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border:1px solid #dde5ef;border-radius:12px;overflow:hidden;font-family:'Segoe UI',Arial,sans-serif;">
        <tr>
          <td style="background:#0d2544;padding:18px 24px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td width="48" valign="middle" style="padding-inline-end:12px;">
                  {{departmentLogo}}
                </td>
                <td valign="middle">
                  <div style="font-size:15px;font-weight:700;color:#ffffff;letter-spacing:-.01em;line-height:1.3;">
                    {{departmentName}}
                  </div>
                  <div style="margin-top:3px;font-family:Consolas,Menlo,monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#b9c8dc;">
                    Finding on asset
                  </div>
                </td>
                <td align="right" valign="middle">
                  {{badge}}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:22px 28px 10px;">
            <div style="font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5a6b80;margin-bottom:8px;">
              Matched vulnerability
            </div>
            <div style="font-size:20px;line-height:1.3;font-weight:700;color:#0f1f33;letter-spacing:-.015em;">
              {{title}}
            </div>
            <div style="margin-top:8px;font-family:Consolas,Menlo,monospace;font-size:11px;letter-spacing:.04em;color:#5a6b80;">
              {{event}} &middot; {{sentAt}}
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 28px 6px;">
            <p style="margin:0 0 18px;font-size:14px;line-height:1.65;color:#2a3f5c;">
              {{summary}}
            </p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px;border:1px solid #dde5ef;border-radius:10px;background:#f8fafc;">
              <tr>
                <td style="padding:14px 16px;font-size:12px;line-height:1.55;color:#2a3f5c;">
                  <div style="font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5a6b80;margin-bottom:6px;">What this means</div>
                  The listed technology and version on this asset matched a known vulnerable range. Confirm the exposure, triage the finding, and track remediation in Xeander.
                </td>
              </tr>
            </table>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:13px;border-top:1px solid #dde5ef;">
              {{facts}}
            </table>
            <p style="margin:22px 0 4px;font-size:11.5px;line-height:1.6;color:#5a6b80;">
              You receive this notification for {{event}}. Delivery reference below.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px;border-top:1px solid #dde5ef;background:#f6f8fb;font-size:11px;color:#5a6b80;">
            Sent by {{departmentName}} via Xeander &middot; Do not reply &middot; Ref {{deliveryId}}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;

/** Built-in wording for finding discovery mails when no override is stored. */
export function builtInFindingTemplate(event: string): { subjectTemplate: string; htmlTemplate: string } | null {
  if (event === 'finding.created' || event === 'finding.updated' || event === 'finding.deleted') {
    return { subjectTemplate: FINDING_ON_ASSET_SUBJECT, htmlTemplate: FINDING_ON_ASSET_HTML };
  }
  return null;
}
