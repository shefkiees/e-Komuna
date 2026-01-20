const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailRequest {
    to: string;
    subject?: string;
    text?: string;
    html?: string;
    type?: "signup" | "recovery" | "custom";
    code?: string;
}

const getSignupTemplate = (code: string) => ({
    subject: "Kodi juaj i verifikimit - e-Komuna",
    text: `Pershendetje,\n\nKodi juaj i verifikimit eshte: ${code}\n\nKy kod skadon pas 10 minutash.\nMos e ndani kete kod me askend.\n\nFaleminderit,\nEkipi i e-Komuna`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px 16px 0 0; padding: 40px 30px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">e-Komuna</h1>
      </td>
    </tr>
    <tr>
      <td style="background-color: #ffffff; padding: 40px 30px; border-radius: 0 0 16px 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <h2 style="color: #1f2937; margin: 0 0 16px 0; font-size: 22px; font-weight: 600; text-align: center;">
          Verifikoni Email-in Tuaj
        </h2>
        <p style="color: #6b7280; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0; text-align: center;">
          Pershendetje! Ju lutem perdorni kodin e meposhtem per te verifikuar adresen tuaj te email-it.
        </p>
        <div style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); border-radius: 12px; padding: 30px; text-align: center; margin-bottom: 30px;">
          <p style="color: #6b7280; font-size: 14px; margin: 0 0 12px 0; text-transform: uppercase; letter-spacing: 1px;">
            Kodi juaj i verifikimit
          </p>
          <div style="font-family: 'Courier New', monospace; font-size: 36px; font-weight: 700; color: #1f2937; letter-spacing: 8px;">
            ${code}
          </div>
        </div>
        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
          <p style="color: #92400e; font-size: 14px; margin: 0;">
            <strong>Kujdes:</strong> Ky kod skadon pas 10 minutash. Mos e ndani kete kod me askend.
          </p>
        </div>
        <p style="color: #9ca3af; font-size: 14px; text-align: center; margin: 0;">
          Nese nuk e keni kerkuar kete kod, ju lutem injoroni kete email.
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 30px; text-align: center;">
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">
          &copy; 2025 e-Komuna. Te gjitha te drejtat e rezervuara.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `,
});

const getRecoveryTemplate = (code: string) => ({
    subject: "Rivendosni fjalekalimin - e-Komuna",
    text: `Pershendetje,\n\nKeni kerkuar te rivendosni fjalekalimin. Kodi juaj eshte: ${code}\n\nKy kod skadon pas 10 minutash.\nNese nuk e keni kerkuar kete, injoroni kete email.\n\nFaleminderit,\nEkipi i e-Komuna`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <tr>
      <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px 16px 0 0; padding: 40px 30px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">e-Komuna</h1>
      </td>
    </tr>
    <tr>
      <td style="background-color: #ffffff; padding: 40px 30px; border-radius: 0 0 16px 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
        <h2 style="color: #1f2937; margin: 0 0 16px 0; font-size: 22px; font-weight: 600; text-align: center;">
          Rivendosni Fjalekalimin
        </h2>
        <p style="color: #6b7280; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0; text-align: center;">
          Keni kerkuar te rivendosni fjalekalimin tuaj. Perdorni kodin e meposhtem per te vazhduar.
        </p>
        <div style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); border-radius: 12px; padding: 30px; text-align: center; margin-bottom: 30px;">
          <p style="color: #6b7280; font-size: 14px; margin: 0 0 12px 0; text-transform: uppercase; letter-spacing: 1px;">
            Kodi juaj
          </p>
          <div style="font-family: 'Courier New', monospace; font-size: 36px; font-weight: 700; color: #1f2937; letter-spacing: 8px;">
            ${code}
          </div>
        </div>
        <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
          <p style="color: #92400e; font-size: 14px; margin: 0;">
            <strong>Kujdes:</strong> Ky kod skadon pas 10 minutash.
          </p>
        </div>
        <div style="background-color: #fee2e2; border-left: 4px solid #ef4444; padding: 16px; border-radius: 0 8px 8px 0;">
          <p style="color: #991b1b; font-size: 14px; margin: 0;">
            Nese nuk e keni kerkuar kete ndryshim, ju lutem injoroni kete email. Llogaria juaj eshte e sigurt.
          </p>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding: 30px; text-align: center;">
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">
          &copy; 2025 e-Komuna. Te gjitha te drejtat e rezervuara.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `,
});

Deno.serve(async (req: Request): Promise<Response> => {
    // Handle CORS preflight
    if (req.method === "OPTIONS") {
        return new Response("ok", { status: 200, headers: corsHeaders });
    }

    try {
        const apiKey = Deno.env.get("RESEND_API_KEY");
        if (!apiKey) {
            throw new Error("RESEND_API_KEY not configured");
        }

        const body: EmailRequest = await req.json();
        const { to, type, code } = body;

        if (!to) {
            return new Response(
                JSON.stringify({ error: "Missing 'to' field" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        let subject: string;
        let html: string;
        let text: string;

        // Select template based on type
        if (type === "signup" && code) {
            const template = getSignupTemplate(code);
            subject = template.subject;
            html = template.html;
            text = template.text;
        } else if (type === "recovery" && code) {
            const template = getRecoveryTemplate(code);
            subject = template.subject;
            html = template.html;
            text = template.text;
        } else {
            // Custom email (backward compatibility)
            subject = body.subject || "Mesazh nga e-Komuna";
            html = body.html || "";
            text = body.text || "";
        }

        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                from: "e-Komuna <onboarding@resend.dev>",
                to,
                subject,
                text,
                html,
            }),
        });

        const data = await response.json();

        if (response.ok) {
            return new Response(
                JSON.stringify({ success: true, id: data.id }),
                { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        } else {
            return new Response(
                JSON.stringify({ error: data.message || "Failed to send email" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }
    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
