import Link from "next/link";
import LegalPage from "@/app/components/LegalPage";

export const metadata = {
  title: "Terms & Conditions",
  description: "The terms for using mayankagarwal.org.",
};

const EMAIL = "mayank@geekcreativeagency.com";

export default function TermsPage() {
  return (
    <LegalPage eyebrow="Legal" title="Terms & Conditions" updated="8 December 2026">
      <p>By using mayankagarwal.org you agree to these terms. If you don’t agree, please don’t use the website.</p>

      <h2>Using the website</h2>
      <ul>
        <li>Use the website lawfully and respectfully, and don’t try to break, overload or misuse it.</li>
        <li>Don’t post or send anything abusive, misleading or that you don’t have the right to share.</li>
      </ul>

      <h2>Your account</h2>
      <p>
        You can log in with your Google account. You are responsible for activity on your account. We may suspend or remove accounts
        that break these terms.
      </p>

      <h2>Content</h2>
      <p>
        Articles, images and other content on this website belong to Mayank Agarwal unless stated otherwise. You may share links to it,
        but please don’t copy or republish it without permission.
      </p>

      <h2>Other websites</h2>
      <p>
        Links to ventures and other websites (such as Geek, Sustainify or Project 100) open sites we don’t control; their own terms
        apply there.
      </p>

      <h2>No guarantees</h2>
      <p>
        The website and its content are provided “as is”. We try to keep everything accurate and available, but we can’t promise it
        will always be error-free or online.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms from time to time. The date at the top shows the latest version.</p>

      <h2>Contact</h2>
      <p>
        Questions? Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or use the <Link href="/contact">contact page</Link>. See also our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </LegalPage>
  );
}
