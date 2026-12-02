
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | KWARIHUB",
  description:
    "Learn how KWARIHUB collects, uses, stores and protects your personal information.",
};

const sections = [
  {
    title: "1. Introduction",
    content: (
      <>
        <p>
          Welcome to KWARIHUB, an online textile and fashion marketplace
          operated by Ztech Universal Solution in Nigeria.
        </p>
        <p>
          This Privacy Policy explains how we collect, use, store, protect
          and share personal information when you use our website,
          application and marketplace services.
        </p>
      </>
    ),
  },
  {
    title: "2. Information We Collect",
    content: (
      <>
        <h3 className="font-semibold">Account information</h3>
        <p>
          We may collect your first name, last name, username, email
          address, phone number, password hash, account status and
          verification information.
        </p>

        <h3 className="mt-5 font-semibold">Profile and images</h3>
        <p>
          We may collect profile pictures, product photographs and
          other images that you voluntarily upload.
        </p>

        <h3 className="mt-5 font-semibold">Vendor information</h3>
        <p>
          Vendors may provide their business name, description,
          business phone number, email address, country, state, city
          and business address.
        </p>

        <h3 className="mt-5 font-semibold">Orders and delivery</h3>
        <p>
          We collect order details, products purchased, order history,
          shipping addresses, delivery information, amounts, discounts
          and order status.
        </p>

        <h3 className="mt-5 font-semibold">Payments and wallet transactions</h3>
        <p>
          We may process payment amounts, currency, payment references,
          transaction references, payment methods, payment status and
          wallet transaction records.
        </p>

        <h3 className="mt-5 font-semibold">Technical and security information</h3>
        <p>
          We may process IP addresses, authentication records, session
          information and audit logs to protect our services and users.
        </p>

        <h3 className="mt-5 font-semibold">Notifications and communications</h3>
        <p>
          We may store in-app notifications and use your email address
          to send account verification, password reset and important
          service communications.
        </p>
      </>
    ),
  },
  {
    title: "3. How We Use Your Information",
    content: (
      <ul className="list-disc space-y-2 pl-6">
        <li>Create and manage user accounts.</li>
        <li>Authenticate users and protect account access.</li>
        <li>Manage vendor registrations and product listings.</li>
        <li>Process orders and coordinate deliveries.</li>
        <li>Initiate and verify payments.</li>
        <li>Maintain wallet and transaction records.</li>
        <li>Send notifications and service communications.</li>
        <li>Provide customer and vendor support.</li>
        <li>Prevent fraud and unauthorized access.</li>
        <li>Comply with applicable legal obligations.</li>
      </ul>
    ),
  },
  {
    title: "4. Payment Processing",
    content: (
      <>
        <p>
          KWARIHUB uses Paystack as its primary payment provider.
          Payment transactions are processed through Paystack's
          payment infrastructure.
        </p>
        <p>
          We may receive and store transaction references, payment
          status, amounts, currency and payment method information
          to confirm and manage orders.
        </p>
        <p>
          Payment information submitted directly to Paystack is
          subject to Paystack's privacy and security practices.
          Please review Paystack's privacy policy for further details.
        </p>
        <a
          href="https://paystack.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline"
        >
          Paystack Privacy Policy
        </a>
      </>
    ),
  },
  {
    title: "5. How We Share Information",
    content: (
      <>
        <p>We do not sell your personal information.</p>
        <p>We may share relevant information with:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            Payment providers such as Paystack to process transactions.
          </li>
          <li>
            Vendors who need relevant order and delivery details to
            fulfil customer purchases.
          </li>
          <li>
            Hosting, database, email, storage and technical service
            providers who help operate KWARIHUB.
          </li>
          <li>
            Legal or regulatory authorities where disclosure is
            required by law.
          </li>
          <li>
            Relevant parties in a business merger, acquisition or
            restructuring, where legally permitted.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "6. Data Storage and Security",
    content: (
      <p>
        We use reasonable technical and organizational safeguards
        designed to protect personal information against unauthorized
        access, alteration, disclosure, loss or misuse. These may
        include password hashing, authentication controls, restricted
        access and security monitoring. However, no electronic storage
        or transmission method can be guaranteed to be completely secure.
      </p>
    ),
  },
  {
    title: "7. Data Retention",
    content: (
      <p>
        We retain personal information for as long as reasonably
        necessary to provide our services, maintain accounts, complete
        transactions, resolve disputes, prevent fraud and comply with
        legal and regulatory obligations. When information is no
        longer required, we take reasonable steps to delete or
        anonymize it, subject to lawful retention requirements.
      </p>
    ),
  },
  {
    title: "8. Your Privacy Rights",
    content: (
      <>
        <p>
          Subject to applicable law, you may request to:
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Access personal information associated with your account.</li>
          <li>Correct inaccurate information.</li>
          <li>Request deletion of your account and personal information.</li>
          <li>Raise concerns about how your information is processed.</li>
        </ul>
      </>
    ),
  },
  {
    title: "9. Account Deletion",
    content: (
      <>
        <p>
          You may request deletion of your KWARIHUB account by
          contacting us at support@kwarihub.com.
        </p>
        <p>
          Please use the subject line "KWARIHUB Account Deletion
          Request" and provide the email address associated with
          your account. We may request reasonable information to
          verify account ownership.
        </p>
        <p>
          We will process verified requests within a reasonable
          period, subject to applicable legal requirements.
          Certain transaction, financial and security records may
          need to be retained where required by law.
        </p>
        <a
          href="mailto:support@kwarihub.com?subject=KWARIHUB%20Account%20Deletion%20Request"
          className="inline-flex rounded-lg bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800"
        >
          Request Account Deletion
        </a>
      </>
    ),
  },
  {
    title: "10. Third-Party Services",
    content: (
      <p>
        KWARIHUB may use third-party services for payment processing,
        hosting, email delivery, database infrastructure and other
        operational purposes. These providers may process information
        under their own privacy policies and applicable agreements.
      </p>
    ),
  },
  {
    title: "11. Children's Privacy",
    content: (
      <p>
        KWARIHUB is not designed to knowingly collect personal
        information from children without appropriate authorization.
        If you believe a child has provided personal information
        inappropriately, please contact us.
      </p>
    ),
  },
  {
    title: "12. Changes to This Policy",
    content: (
      <p>
        We may update this Privacy Policy when our services, data
        practices or legal obligations change. Any updated version
        will be published on this page with a revised Last Updated
        date.
      </p>
    ),
  },
  {
    title: "13. Contact Us",
    content: (
      <>
        <p>
          For questions, privacy requests or complaints, contact:
        </p>
        <div className="mt-4 rounded-xl bg-gray-50 p-5">
          <p className="font-bold">KWARIHUB</p>
          <p>Operated by Ztech Universal Solution</p>
          <p>Nigeria</p>
          <p>
            Email:{" "}
            <a
              href="mailto:support@kwarihub.com"
              className="text-blue-700 underline"
            >
              support@kwarihub.com
            </a>
          </p>
        </div>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white text-gray-800">
      <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
        <header className="mb-12 border-b border-gray-200 pb-8">
          <p className="mb-3 font-semibold tracking-widest text-blue-700">
            KWARIHUB
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-gray-950">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-gray-500">
            Effective Date: 2 December 2026
          </p>
          <p className="mt-2 text-gray-600">
            Your privacy matters to us. Learn how we handle your
            personal information when you use KWARIHUB.
          </p>
        </header>

        <div className="space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-4 text-xl font-bold text-gray-950">
                {section.title}
              </h2>
              <div className="space-y-4 leading-7 text-gray-600">
                {section.content}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-16 border-t border-gray-200 pt-8 text-center text-sm text-gray-500">
          © 2026 KWARIHUB. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
