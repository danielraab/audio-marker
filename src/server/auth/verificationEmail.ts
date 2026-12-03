import { getTranslations } from "next-intl/server";
import { createTransport } from "nodemailer";
import { env } from "~/env";

export interface VerificationEmailTexts {
  subject: string;
  heading: (host: string) => string;
  button: string;
  ignoreNotice: string;
}

interface VerificationEmailContent {
  url: string;
  host: string;
  brandColor?: string;
  buttonTextColor?: string;
}

/** Email layout based on the former Auth.js default, with translated texts. */
export function renderVerificationEmail(
  { url, host, brandColor, buttonTextColor }: VerificationEmailContent,
  texts: VerificationEmailTexts,
) {
  // Invisible space prevents mail clients from turning the host into a link
  const escapedHost = host.replace(/\./g, "&#8203;.");
  const color = {
    background: "#f9f9f9",
    text: "#444",
    mainBackground: "#fff",
    button: brandColor ?? "#346df1",
    buttonText: buttonTextColor ?? "#fff",
  };

  return {
    subject: texts.subject,
    text: `${texts.heading(host)}\n${url}\n\n${texts.ignoreNotice}\n`,
    html: `
<body style="background: ${color.background};">
  <table width="100%" border="0" cellspacing="20" cellpadding="0"
    style="background: ${color.mainBackground}; max-width: 600px; margin: auto; border-radius: 10px;">
    <tr>
      <td align="center"
        style="padding: 10px 0px; font-size: 22px; font-family: Helvetica, Arial, sans-serif; color: ${color.text};">
        ${texts.heading(`<strong>${escapedHost}</strong>`)}
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 20px 0;">
        <table border="0" cellspacing="0" cellpadding="0">
          <tr>
            <td align="center" style="border-radius: 5px;" bgcolor="${color.button}"><a href="${url}"
                target="_blank"
                style="font-size: 18px; font-family: Helvetica, Arial, sans-serif; color: ${color.buttonText}; text-decoration: none; border-radius: 5px; padding: 10px 20px; border: 1px solid ${color.button}; display: inline-block; font-weight: bold;">${texts.button}</a></td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td align="center"
        style="padding: 0px 0px 10px 0px; font-size: 16px; line-height: 22px; font-family: Helvetica, Arial, sans-serif; color: ${color.text};">
        ${texts.ignoreNotice}
      </td>
    </tr>
  </table>
</body>
`,
  };
}

export async function sendMagicLink({
  email: recipient,
  url,
}: {
  email: string;
  url: string;
}) {
  const t = await getTranslations("VerificationEmail");
  const host = new URL(url).host;
  const email = renderVerificationEmail(
    { url, host },
    {
      subject: t("subject", { host }),
      heading: (hostValue) => t("heading", { host: hostValue }),
      button: t("button"),
      ignoreNotice: t("ignoreNotice"),
    },
  );

  const transport = createTransport({
    host: env.EMAIL_SERVER_HOST,
    port: Number.parseInt(env.EMAIL_SERVER_PORT ?? "587", 10),
    auth: {
      user: env.EMAIL_SERVER_USER,
      pass: env.EMAIL_SERVER_PASSWORD,
    },
  });
  const result = await transport.sendMail({
    to: recipient,
    from: env.EMAIL_FROM,
    ...email,
  });
  const failed = [...result.rejected, ...(result.pending ?? [])].filter(
    Boolean,
  );
  if (failed.length) {
    throw new Error(`Email (${failed.join(", ")}) could not be sent`);
  }
}
