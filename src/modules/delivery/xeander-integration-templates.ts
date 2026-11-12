/**
 * Built-in Xeander integration-test message shapes.
 *
 * Used when an operator sends a console/department test email or Telegram
 * message, so polluted custom HTML (for example a pasted report) cannot
 * masquerade as the product's outbound identity.
 *
 * Visual language matches `docs/email-templates/01-critical-alert.html` and
 * `02-asset-finding.html`: light surface, navy brand bar, department mark.
 */

export const XEANDER_EMAIL_TEST_SUBJECT = '[{{departmentName}}] {{title}}';

/** Green check mark for the integration-test “what this means” callout. */
export const XEANDER_EMAIL_CHECK_MARK =
  '<img src="data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">' +
      '<circle cx="18" cy="18" r="18" fill="#1a7a4c"/>' +
      '<path d="M10.5 18.2l5.1 5.1 10.2-11.4" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>',
  ) +
  '" alt="" width="18" height="18" style="display:block;width:18px;height:18px;" />';

const XEANDER_EMAIL_TEST_HTML_SOURCE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<title>{{departmentName}} — Integration test</title>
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
                    Integration test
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
              Channel check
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
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:6px;">
                    <tr>
                      <td width="22" valign="middle" style="padding-inline-end:8px;">
                        __CHECK_MARK__
                      </td>
                      <td valign="middle" style="font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#5a6b80;">
                        What this means
                      </td>
                    </tr>
                  </table>
                  This message left Xeander through the department SMTP relay. Receiving it confirms the From address, authentication, and delivery path are working.
                </td>
              </tr>
            </table>

            {{descriptionBlock}}

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:13px;border-top:1px solid #dde5ef;">
              {{facts}}
            </table>

            {{cpesBlock}}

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

export const XEANDER_EMAIL_TEST_HTML = XEANDER_EMAIL_TEST_HTML_SOURCE.replace(
  '__CHECK_MARK__',
  XEANDER_EMAIL_CHECK_MARK,
);

/** Telegram MarkdownV2 body for integration tests (values are escaped by the destination). */
export const XEANDER_TELEGRAM_TEST_MARKDOWN = `*Xeander · Integration test*

This Telegram channel can deliver from Xeander\\.

• Event: \`{{event}}\`
• Delivery: \`{{deliveryId}}\`
• Attempt: \`{{attempt}}\`
• Sent: \`{{sentAt}}\`

*{{title}}*
{{summary}}`;
