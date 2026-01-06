import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";

const TermsAndConditionsDialog = ({ open, onOpenChange }) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black bg-opacity-50 z-40" />
        <Dialog.Content
          className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-xl w-full max-w-4xl z-50 max-h-[90vh] flex flex-col"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <div className="flex justify-between items-center p-6 pb-0">
            <Dialog.Title className="text-2xl font-bold text-gray-900">
              Terms and Conditions
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </Dialog.Close>
          </div>

          <SimpleBar className="flex-1 px-6" style={{ maxHeight: "calc(90vh - 140px)" }}>
          <div className="space-y-6 text-gray-700 pt-6">
            {/* Last Updated */}
            <p className="text-sm text-gray-600">
              <strong>Last Updated:</strong> January 1, 2025
            </p>

            {/* Introduction */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                1. Introduction
              </h2>
              <p className="text-sm leading-relaxed">
                Welcome to FC-Cubic ("we," "our," or "us"). These Terms and
                Conditions ("Terms") govern your access to and use of our
                services, including our website, applications, and any related
                services (collectively, the "Service"). By accessing or using
                the Service, you agree to be bound by these Terms. If you do
                not agree to these Terms, please do not use the Service.
              </p>
            </section>

            {/* Account Registration */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                2. Account Registration
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <p>
                  <strong>2.1 Eligibility:</strong> You must be at least 18
                  years old to create an account and use our Service. By
                  creating an account, you represent and warrant that you meet
                  this age requirement.
                </p>
                <p>
                  <strong>2.2 Account Information:</strong> You agree to
                  provide accurate, current, and complete information during
                  the registration process and to update such information to
                  keep it accurate, current, and complete.
                </p>
                <p>
                  <strong>2.3 Account Security:</strong> You are responsible
                  for maintaining the confidentiality of your account
                  credentials and for all activities that occur under your
                  account. You agree to notify us immediately of any
                  unauthorized use of your account.
                </p>
                <p>
                  <strong>2.4 Organization Accounts:</strong> If you are
                  registering on behalf of an organization, you represent and
                  warrant that you have the authority to bind that organization
                  to these Terms.
                </p>
              </div>
            </section>

            {/* Use of Service */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                3. Use of Service
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <p>
                  <strong>3.1 License:</strong> Subject to your compliance with
                  these Terms, we grant you a limited, non-exclusive,
                  non-transferable, and revocable license to access and use the
                  Service for your personal or internal business purposes.
                </p>
                <p>
                  <strong>3.2 Prohibited Activities:</strong> You agree not to:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    Use the Service for any illegal purpose or in violation of
                    any laws
                  </li>
                  <li>
                    Attempt to gain unauthorized access to any portion of the
                    Service
                  </li>
                  <li>
                    Interfere with or disrupt the integrity or performance of
                    the Service
                  </li>
                  <li>
                    Upload or transmit viruses, malware, or any other malicious
                    code
                  </li>
                  <li>
                    Collect or harvest any information from the Service using
                    automated means
                  </li>
                  <li>
                    Impersonate any person or entity or misrepresent your
                    affiliation with any person or entity
                  </li>
                </ul>
              </div>
            </section>

            {/* Data and Privacy */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                4. Data and Privacy
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <p>
                  <strong>4.1 Data Upload:</strong> You retain all rights to
                  any data you upload to the Service. By uploading data, you
                  grant us a license to process, store, and analyze such data
                  solely for the purpose of providing the Service to you.
                </p>
                <p>
                  <strong>4.2 Data Security:</strong> We implement reasonable
                  security measures to protect your data. However, no method of
                  transmission over the Internet or electronic storage is 100%
                  secure.
                </p>
                <p>
                  <strong>4.3 Privacy Policy:</strong> Our collection and use
                  of personal information is governed by our Privacy Policy,
                  which is incorporated into these Terms by reference.
                </p>
              </div>
            </section>

            {/* Modules and Features */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                5. Modules and Features
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <p>
                  <strong>5.1 Module Access:</strong> Your access to specific
                  modules (Data Upload, Pre-Processing, Analysis, Query Window) is
                  determined by your subscription level and account type.
                </p>
                <p>
                  <strong>5.2 Module Changes:</strong> We reserve the right to
                  modify, suspend, or discontinue any module or feature at any
                  time with or without notice.
                </p>
                <p>
                  <strong>5.3 Beta Features:</strong> We may offer beta or
                  experimental features. These features are provided "as is"
                  and may not function as intended.
                </p>
              </div>
            </section>

            {/* Payment and Billing */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                6. Payment and Billing
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <p>
                  <strong>6.1 Subscription Fees:</strong> Certain features or
                  modules may require payment of subscription fees. All fees
                  are non-refundable unless otherwise stated.
                </p>
                <p>
                  <strong>6.2 Billing:</strong> By providing payment
                  information, you authorize us to charge the applicable fees
                  to your chosen payment method.
                </p>
                <p>
                  <strong>6.3 Price Changes:</strong> We reserve the right to
                  change our pricing at any time. We will provide you with
                  notice of any price changes.
                </p>
              </div>
            </section>

            {/* Intellectual Property */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                7. Intellectual Property
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <p>
                  <strong>7.1 Our Rights:</strong> The Service and its original
                  content, features, and functionality are owned by FC-Cubic
                  and are protected by international copyright, trademark,
                  patent, trade secret, and other intellectual property laws.
                </p>
                <p>
                  <strong>7.2 Your Rights:</strong> You retain all rights to
                  your data and content. However, you grant us a worldwide,
                  non-exclusive license to use your data to provide and improve
                  the Service.
                </p>
              </div>
            </section>

            {/* Termination */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                8. Termination
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <p>
                  <strong>8.1 By You:</strong> You may terminate your account
                  at any time by contacting us or using the account termination
                  feature in your settings.
                </p>
                <p>
                  <strong>8.2 By Us:</strong> We may suspend or terminate your
                  access to the Service at any time, with or without cause,
                  with or without notice, effective immediately.
                </p>
                <p>
                  <strong>8.3 Effect of Termination:</strong> Upon termination,
                  your right to use the Service will immediately cease. We may
                  delete your account and data after termination.
                </p>
              </div>
            </section>

            {/* Disclaimers */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                9. Disclaimers
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <p>
                  THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT
                  WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING
                  BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY,
                  FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. WE DO
                  NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED,
                  ERROR-FREE, OR SECURE.
                </p>
              </div>
            </section>

            {/* Limitation of Liability */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                10. Limitation of Liability
              </h2>
              <div className="space-y-3 text-sm leading-relaxed">
                <p>
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, FC-CUBIC SHALL NOT BE
                  LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL,
                  OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES,
                  WHETHER INCURRED DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA,
                  USE, GOODWILL, OR OTHER INTANGIBLE LOSSES.
                </p>
              </div>
            </section>

            {/* Governing Law */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                11. Governing Law
              </h2>
              <p className="text-sm leading-relaxed">
                These Terms shall be governed by and construed in accordance
                with the laws of the United States, without regard to its
                conflict of law provisions.
              </p>
            </section>

            {/* Changes to Terms */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                12. Changes to Terms
              </h2>
              <p className="text-sm leading-relaxed">
                We reserve the right to modify these Terms at any time. We will
                notify you of any changes by posting the new Terms on this
                page and updating the "Last Updated" date. Your continued use
                of the Service after such modifications constitutes your
                acceptance of the updated Terms.
              </p>
            </section>

            {/* Contact Information */}
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">
                13. Contact Information
              </h2>
              <div className="text-sm leading-relaxed space-y-2">
                <p>
                  If you have any questions about these Terms, please contact
                  us at:
                </p>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p>
                    <strong>FC-Cubic Support</strong>
                  </p>
                  <p>Email: support@fc-cubic.com</p>
                  <p>Phone: +1 (555) 123-4567</p>
                  <p>Address: 123 Tech Street, Silicon Valley, CA 94025, USA</p>
                </div>
              </div>
            </section>

            {/* Acceptance */}
            <section className="bg-[#FEF2F0] border border-[#E83F24] rounded-lg p-4">
              <p className="text-sm leading-relaxed">
                <strong className="text-[#E83F24]">
                  By creating an account and using our Service, you acknowledge
                  that you have read, understood, and agree to be bound by
                  these Terms and Conditions.
                </strong>
              </p>
            </section>
          </div>
          </SimpleBar>

          {/* Close Button */}
          <div className="p-6 pt-0 flex justify-end">
            <Dialog.Close asChild>
              <button className="px-6 py-2 bg-[#E83F24] text-white rounded-md hover:bg-[#d63820] transition-colors font-medium">
                Close
              </button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default TermsAndConditionsDialog;
