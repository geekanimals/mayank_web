"use client";

import Link from "next/link";
import DebateEditor from "../../_components/DebateEditor";

export default function NewDebate() {
  return (
    <>
      <div className="a-head">
        <div>
          <h1 className="a-h1">New debate</h1>
          <p className="a-sub">Fill the steps, then Publish. Put the page link in your LinkedIn post so people come here to join.</p>
        </div>
        <Link href="/admin/debates" className="a-btn a-btn--ghost">
          ← All debates
        </Link>
      </div>
      <DebateEditor />
    </>
  );
}
