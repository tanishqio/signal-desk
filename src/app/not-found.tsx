import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <h1 className="page-title">Not on this desk</h1>
      <p className="lede">That page or target is missing.</p>
      <Link className="main-button" href="/desk">
        Back to the desk
      </Link>
    </main>
  );
}
