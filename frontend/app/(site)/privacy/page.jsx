import Link from "next/link";
import LegalPage from "@/app/components/LegalPage";

export const metadata = {
  title: "Privacy Policy",
  description: "How mayankagarwal.org collects, uses and protects your information.",
};

const EMAIL = "mayank@geekcreativeagency.com";

export default function PrivacyPage() {
  return (
    <LegalPage eyebrow="Legal" title="Privacy Policy" updated="8 December 2026">
      <p>
        This policy explains what information mayankagarwal.org (“we”, “us”) collects when you use this website, why we collect it and
        what we do with it.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <b>When you log in with Google or LinkedIn:</b> your name, email address, profile photo and account ID, shared by Google or
          LinkedIn with your permission. We never see or store your Google or LinkedIn password.
        </li>
        <li>
          <b>If you set a password:</b> we store only a secure, one-way hash of it — never the password itself.
        </li>
        <li>
          <b>When you join a debate:</b> your first name, photo, chosen side, opening point and (if you add it) your LinkedIn comment link are
          shown on that debate’s page. The host uses your email only to send you that debate’s meeting invite and reminders.
        </li>
        <li>
          <b>When you send a message:</b> the name, email, phone number (optional) and message you enter in the contact form.
        </li>
        <li>
          <b>When you subscribe:</b> the email address you enter for the newsletter.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To sign you in and show your details on your profile page.</li>
        <li>To reply to your messages and send the newsletter you asked for.</li>
        <li>To keep the website secure and working properly.</li>
      </ul>
      <p>We do not sell your information or share it with advertisers.</p>

      <h2>Cookies</h2>
      <p>
        We use only the cookies needed to keep you signed in and to protect the sign-in process. We do not use advertising or tracking
        cookies.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep your account details while your account exists, and messages and newsletter emails until they are no longer needed or
        you ask us to delete them.
      </p>

      <h2>Your choices</h2>
      <p>
        You can log out at any time from your profile page. To see, correct or delete the information we hold about you, email{" "}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. You can also remove this website’s access from your Google or LinkedIn account settings.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy? Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or use the <Link href="/contact">contact page</Link>.
      </p>
    </LegalPage>
  );
}
