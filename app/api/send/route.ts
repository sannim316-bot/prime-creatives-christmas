
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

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

    const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;

    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
      console.error("Gmail environment variables are missing");

      return NextResponse.json(
        { error: "Email delivery is not configured yet." },
        { status: 503 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD.replace(/\s/g, ""),
      },
    });

    const safeName = escapeHtml(name.trim());

    const html = `
      <div style="margin:0;background:#f5f3ef;padding:36px 14px;font-family:Arial,Helvetica,sans-serif;color:#262321">
        <div style="max-width:620px;margin:0 auto;background:#fff">
          <div style="height:7px;background:#990000"></div>

          <div style="padding:42px 48px 18px;text-align:center">
            <div style="font-size:12px;letter-spacing:5px;font-weight:bold;color:#990000">
              THE PRIME CREATIVES
            </div>

            <div style="font-size:34px;line-height:1.2;margin:30px 0 8px;color:#990000;font-family:Georgia,serif">
              A little Christmas<br/>something, just for you.
            </div>

            <div style="width:48px;height:2px;background:#ffcc00;margin:24px auto"></div>
          </div>

          <div style="padding:12px 48px 48px;font-size:15px;line-height:1.85;color:#555">
            <p style="color:#222">Dear ${safeName},</p>

            <p style="font-size:20px;color:#990000;font-family:Georgia,serif">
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
              <strong style="color:#990000">THE PRIME CREATIVES</strong>
            </p>
          </div>

          <div style="background:#990000;color:#fff;text-align:center;padding:22px 18px;font-size:11px;letter-spacing:2px">
            CREATE. CONNECT. CURATE POSSIBILITIES.
          </div>

          <div style="height:5px;background:#ffcc00"></div>
        </div>
      </div>
    `;

    const text = `Dear ${name.trim()},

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

    // Send email through Gmail SMTP
    const info = await transporter.sendMail({
      from: {
        name: "THE PRIME CREATIVES",
        address: GMAIL_USER,
      },
      to: email.trim(),
      subject: "A Little Christmas Something, Just for You. | PRIME CREATIVES",
      html,
      text,
    });

    // Confirm actual SMTP response in terminal
    console.log("GMAIL DELIVERY SUCCESS:", info.messageId);
    console.log("GMAIL RESPONSE:", info.response);

    return NextResponse.json({ ok: true });

  } catch (error) {
    console.error("EMAIL DELIVERY ERROR:", error);

    return NextResponse.json(
      {
        error:
          "We could not deliver the email right now. Please try again shortly.",
      },
      { status: 502 }
    );
  }
}
