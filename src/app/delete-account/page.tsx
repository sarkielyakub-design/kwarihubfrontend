
export const metadata = {
  title: "Delete Your KWARIHUB Account",
  description: "Request deletion of your KWARIHUB account and personal data.",
};

export default function DeleteAccountPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-5 py-16 text-gray-800">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-6 text-3xl font-bold">
          Delete Your KWARIHUB Account
        </h1>

        <p className="mb-5">
          KWARIHUB is operated by Ztech Universal Solution.
          You can request deletion of your account and associated
          personal information using either method below.
        </p>

        <h2 className="mb-3 text-xl font-semibold">
          Method 1: Through the KWARIHUB app
        </h2>
        <p className="mb-6">
          If the account deletion option is available in your
          account settings, follow the in-app instructions to
          submit your deletion request.
        </p>

        <h2 className="mb-3 text-xl font-semibold">
          Method 2: By email
        </h2>
        <p className="mb-4">
          Send an email from your registered email address
          with the subject "KWARIHUB Account Deletion Request".
        </p>

        <a
          href="mailto:support@kwarihub.com?subject=KWARIHUB%20Account%20Deletion%20Request"
          className="inline-block rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white"
        >
          Request Account Deletion
        </a>

        <h2 className="mb-3 mt-8 text-xl font-semibold">
          What happens to your data?
        </h2>
        <p className="mb-4">
          We will delete or anonymize personal account information
          that is no longer required. Certain transaction, financial,
          security and legal records may be retained where required
          by applicable law.
        </p>

        <p className="mb-4">
          We will verify requests and process them within a
          reasonable period, subject to applicable legal obligations.
        </p>

        <h2 className="mb-3 mt-8 text-xl font-semibold">
          Contact
        </h2>
        <p>
          Ztech Universal Solution
          <br />
          Email: support@kwarihub.com
        </p>
      </article>
    </main>
  );
}
