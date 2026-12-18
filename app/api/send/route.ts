
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import path from "node:path";

export const runtime = "nodejs";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });
}

export async function POST(request: Request) {
  try {
    const { name, email, website } = await request.json();

    // Honeypot protection
    if (typeof website === "string" && website.trim()) {
      console.log("Submission blocked by honeypot");
      return NextResponse.json({ ok: true });
    }

    // Validate name
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      name.trim().length > 80
    ) {
      return NextResponse.json(
        { error: "Please enter a name between 2 and 80 characters." },
        { status: 400 }
      );
    }

    // Validate email
    if (
      typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const {
      GMAIL_USER,
      GMAIL_APP_PASSWORD,
      GOOGLE_SHEETS_WEB_APP_URL,
      GOOGLE_SHEETS_SECRET_TOKEN,
    } = process.env;

    if (
      !GMAIL_USER ||
      !GMAIL_APP_PASSWORD ||
      !GOOGLE_SHEETS_WEB_APP_URL ||
      !GOOGLE_SHEETS_SECRET_TOKEN
    ) {
      console.error("Required environment variables are missing");

      return NextResponse.json(
        { error: "The service is not fully configured yet." },
        { status: 503 }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    // Save subscriber details to Google Sheets
    const sheetsResponse = await fetch(GOOGLE_SHEETS_WEB_APP_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: cleanName,
        email: cleanEmail,
        token: GOOGLE_SHEETS_SECRET_TOKEN,
      }),
      redirect: "follow",
      cache: "no-store",
    });

    const sheetsText = await sheetsResponse.text();

    let sheetsResult;

    try {
      sheetsResult = JSON.parse(sheetsText);
    } catch {
      throw new Error("Google Sheets returned an invalid response.");
    }

    if (!sheetsResponse.ok || sheetsResult.success !== true) {
      console.error("Google Sheets save failed:", sheetsResult);
      throw new Error("Could not save subscriber to Google Sheets.");
    }

    console.log("SUBSCRIBER SAVED TO GOOGLE SHEETS:", cleanEmail);

    // Configure Gmail
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD.replace(/\s/g, ""),
      },
    });

    const safeName = escapeHtml(cleanName);

    // Load the Prime Creatives logo
    const logoPath = path.join(
      process.cwd(),
      "public",
      "prime-creatives-logo.webp"
    );

    const html = `
      <div style="margin:0;background:#f5f3ef;padding:36px 14px;font-family:Arial,Helvetica,sans-serif;color:#262321">
        <div style="max-width:620px;margin:0 auto;background:#fff">
          <div style="height:7px;background:#e65b16"></div>

          <div style="padding:35px 30px 18px;text-align:center">
            <img
              src="cid:primecreativeslogo"
              alt="Prime Creatives"
              width="190"
              style="display:block;width:190px;max-width:100%;height:auto;margin:0 auto 25px"
            />

            <div style="font-size:34px;line-height:1.2;margin:20px 0 8px;color:#262321;font-family:Georgia,serif">
              A little Christmas<br/>something, just for you.
            </div>

            <div style="width:48px;height:2px;background:#e65b16;margin:24px auto"></div>
          </div>

          <div style="padding:12px 48px 48px;font-size:15px;line-height:1.85;color:#555">
            <p style="color:#222">Dear ${safeName},</p>

            <p style="font-size:20px;color:#e65b16;font-family:Georgia,serif">
              Merry Christmas!
            </p>

            <p>
              As the year gradually comes to an end, we wanted to take a moment
              to reach out, not to sell you anything, but simply to say
              <strong>THANK YOU.</strong>
            </p>

            <p>
              At PRIME CREATIVES, we believe that every connection tells a story,
              every interaction creates an opportunity, and every bit of support
              makes a difference.
            </p>

            <p>
              Whether you've worked with us, patronised our services, shared our
              work, encouraged us, or simply followed our journey, we want you to
              know that we appreciate having you as part of our story.
            </p>

            <p>
              This year has been another opportunity to create, explore ideas,
              build connections and turn possibilities into something meaningful.
              And we're grateful that, in one way or another, you've been part
              of that journey.
            </p>

            <p>
              As you celebrate this beautiful season, may your days be filled
              with love, laughter, peace and moments worth remembering. May the
              coming year bring you fresh inspiration, bigger opportunities and
              beautiful reasons to celebrate.
            </p>

            <p>
              From all of us at PRIME CREATIVES, we wish you a Merry Christmas
              and a prosperous New Year!
            </p>

            <p>
              Here's to creating more, connecting deeper and making even
              greater things happen.
            </p>

            <p style="margin-top:30px">
              With love and appreciation,<br/>
              <strong style="color:#e65b16">THE PRIME CREATIVES</strong>
            </p>
          </div>

          <div style="background:#171717;color:#fff;text-align:center;padding:22px 18px;font-size:11px;letter-spacing:2px">
            CREATE. CONNECT. CURATE POSSIBILITIES.
          </div>

          <div style="height:5px;background:#e65b16"></div>
        </div>
      </div>
    `;

    const text = `Dear ${cleanName},

Merry Christmas!

As the year gradually comes to an end, we wanted to take a moment to reach out, not to sell you anything, but simply to say THANK YOU.

At PRIME CREATIVES, we believe that every connection tells a story, every interaction creates an opportunity, and every bit of support makes a difference.

Whether you've worked with us, patronised our services, shared our work, encouraged us, or simply followed our journey, we want you to know that we appreciate having you as part of our story.

This year has been another opportunity to create, explore ideas, build connections and turn possibilities into something meaningful. And we're grateful that, in one way or another, you've been part of that journey.

As you celebrate this beautiful season, may your days be filled with love, laughter, peace and moments worth remembering. May the coming year bring you fresh inspiration, bigger opportunities and beautiful reasons to celebrate.

From all of us at PRIME CREATIVES, we wish you a Merry Christmas and a prosperous New Year!

Here's to creating more, connecting deeper and making even greater things happen.

With love and appreciation,
THE PRIME CREATIVES

Create. Connect. Curate Possibilities.`;

    // Send Christmas email with embedded logo
    const info = await transporter.sendMail({
      from: {
        name: "THE PRIME CREATIVES",
        address: GMAIL_USER,
      },
      to: cleanEmail,
      subject: "A Little Christmas Something, Just for You. | PRIME CREATIVES",
      html,
      text,
      attachments: [
        {
          filename: "prime-creatives-logo.webp",
          path: logoPath,
          cid: "primecreativeslogo",
          contentType: "image/webp",
        },
      ],
    });

    console.log("GMAIL DELIVERY SUCCESS:", info.messageId);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("SUBMISSION ERROR:", error);

    return NextResponse.json(
      {
        error:
          "We could not complete your submission right now. Please try again shortly.",
      },
      { status: 502 }
    );
  }
}
