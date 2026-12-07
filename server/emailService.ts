import sgMail from '@sendgrid/mail';
import nodemailer from 'nodemailer';


import generateApplicationPdf from './pdfGeneration';
import { generateCalendarInvite, generateTourConfirmationEmail } from './calendarInvite';
import {
  buildApplicationReceiptHtml,
  buildApplicationReceiptText,
  buildResumeLinkHtml,
  buildAdminPaymentHtml,
  buildAdminPaymentText,
  type ApplicationReceiptData,
  type ResumeLinkData,
  type AdminPaymentNotificationData,
} from './rentalEmailTemplates';

// Re-export types for convenience
export type { ApplicationReceiptData, ResumeLinkData, AdminPaymentNotificationData };

// Initialize SendGrid with API key from environment (used for most emails)
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
const SENDGRID_FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || 'apply@kcoproperties.com';
if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY);
} else {
  console.warn('[EmailService] SENDGRID_API_KEY not set - SendGrid-based emails will not be sent');
}

// Nodemailer SMTP config (used for application PDF email)
const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const SMTP_FROM = process.env.SMTP_FROM || 'apply@kcoproperties.com';

interface TourConfirmationData {
  propertyName: string;
  propertyAddress: string;
  tourDate: string;
  tourTime: string;
  attendeeName: string;
  attendeeEmail: string;
  numberOfPeople: number;
  unitNumber?: string;
}

interface ContactFormEmailData {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export async function sendContactFormEmail(data: ContactFormEmailData): Promise<boolean> {
  const mail = {
    to: ["clientcare@kcoproperties.com", "kcopropertiesllc@gmail.com"],
    replyTo: data.email,
    subject: `Contact Form: ${data.subject}`,
    text: [
      "A new contact form message was submitted.",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone || "Not provided"}`,
      `Subject: ${data.subject}`,
      "",
      "Message:",
      data.message,
    ].join("\n"),
  };

  if (SENDGRID_API_KEY) {
    try {
      await sgMail.send({ ...mail, from: SENDGRID_FROM_EMAIL });
      return true;
    } catch (error) {
      if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
        console.warn("[EmailService] SendGrid contact delivery failed; trying SMTP fallback:", error);
      } else {
        console.error("[EmailService] Failed to send contact form email via SendGrid:", error);
      }
    }
  }

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.error("[EmailService] Cannot send contact form email - SMTP fallback is not configured");
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transporter.sendMail({ ...mail, from: SMTP_FROM });
    return true;
  } catch (error) {
    console.error("[EmailService] Failed to send contact form email via SMTP:", error);
    return false;
  }
}

/**
 * Send tour confirmation email with calendar invite attachment via SendGrid
 */
export async function sendTourConfirmationEmail(data: TourConfirmationData): Promise<boolean> {
  if (!SENDGRID_API_KEY) {
    console.warn('[EmailService] Cannot send email - SENDGRID_API_KEY not configured');
    return false;
  }

  try {
    const icsContent = generateCalendarInvite(data);
    const htmlContent = generateTourConfirmationEmail(data);
    
    // Format date for subject line
    const tourDate = new Date(`${data.tourDate}T${data.tourTime}`);
    const formattedDate = tourDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    
    const subject = `Tour Confirmation - ${data.propertyName}${data.unitNumber ? ` Unit ${data.unitNumber}` : ''} on ${formattedDate}`;
    
    await sgMail.send({
      to: data.attendeeEmail,
      from: 'apply@kcoproperties.com', // Must be verified sender in SendGrid
      subject: subject,
      html: htmlContent,
      attachments: [{
        content: Buffer.from(icsContent).toString('base64'),
        filename: 'tour-invite.ics',
        type: 'text/calendar',
        disposition: 'attachment'
      }]
    });
    
    console.log('[EmailService] Tour confirmation email sent successfully to:', data.attendeeEmail);
    return true;
  } catch (error: any) {
    console.error('[EmailService] Failed to send tour confirmation email:', error);
    if (error.response) {
      console.error('[EmailService] SendGrid error details:', error.response.body);
    }
    return false;
  }
}

/**
 * Send notification to property owner about new tour booking
 */
export async function notifyOwnerOfTourBooking(data: TourConfirmationData): Promise<boolean> {
  try {
    const tourDate = new Date(`${data.tourDate}T${data.tourTime}`);
    const formattedDateTime = tourDate.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
    
    const unitInfo = data.unitNumber ? ` for Unit ${data.unitNumber}` : '';
    
    const content = `
New tour scheduled${unitInfo}:

Property: ${data.propertyName}
Address: ${data.propertyAddress}
Date & Time: ${formattedDateTime}
Attendee: ${data.attendeeName}
Email: ${data.attendeeEmail}
Number of People: ${data.numberOfPeople}

Please prepare the property for showing.
    `.trim();
    
    console.log('[Owner Notification] Tour booking notification prepared');
    console.log(content);
    
    // This would integrate with your owner notification system
    return true;
  } catch (error) {
    console.error('[Owner Notification] Failed to notify owner:', error);
    return false;
  }
}

interface ApplicationInput {
  propertyId: number;
  userId?: number;
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  ssnLast4?: string;
  currentAddress?: string;
  moveInDate?: string;
  moveOutDate?: string;
  reasonForLeaving?: string;
  previousLandlordName?: string;
  previousLandlordPhone?: string;
  employerName?: string;
  position?: string;
  monthlyIncome?: number;
  supervisorContact?: string;
  // Extra employment fields from the frontend form (not stored in DB)
  employerAddress?: string;
  employmentLength?: string;
  additionalIncome?: string;
  additionalIncomeSource?: string;
  supervisorName?: string;
  supervisorPhone?: string;
  additionalOccupants?: string;
  pets?: string;
  vehicles?: string;
  hasPets?: boolean;
  hasVehicles?: boolean;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  consentGiven: boolean;
  signatureData?: string;
  signatureDate?: Date;
  idDocumentUrl?: string;
  incomeProofUrl?: string;
}

export async function sendApplicationPdfEmail(
  application: ApplicationInput,
  propertyName: string
): Promise<boolean> {
  // Use Nodemailer / SMTP for this function so it can be tested independently of SendGrid
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn(
      '[EmailService] Cannot send application PDF - SMTP_HOST/SMTP_USER/SMTP_PASS not configured'
    );
    return false;
  }

  try {
    const pdfBuffer = await generateApplicationPdf(application, propertyName);

    const subject = `New Rental Application - ${application.fullName}`;

    const html = `
      <p>You have received a new rental application.</p>
      <p><strong>Applicant:</strong> ${application.fullName}</p>
      <p>The full application details are attached as a PDF.</p>
    `.trim();

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465, // true for port 465, false for other ports
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: SMTP_FROM,
      to: ['kcopropertiesllc@gmail.com','apply@kcoproperties.com'],
      subject,
      html,
      attachments: [
        {
          filename: 'rental-application.pdf',
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    });

    console.log('[EmailService] Application PDF email sent via Nodemailer for', application.fullName);
    return true;
  } catch (error: any) {
    console.error('[EmailService] Failed to send application PDF email via Nodemailer:', error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Rental App Email Functions
// ---------------------------------------------------------------------------

/**
 * Send application receipt email (rental app feature)
 */
export async function sendApplicationReceipt(data: ApplicationReceiptData): Promise<boolean> {
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn('[EmailService] Cannot send application receipt - SMTP not configured');
    return false;
  }

  if (!data.applicantEmail) {
    console.warn('[EmailService] Cannot send receipt — applicant email is missing.');
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: SMTP_FROM,
      to: data.applicantEmail,
      subject: `Application Received — KCO Properties (#${data.applicationId})`,
      text: buildApplicationReceiptText(data),
      html: buildApplicationReceiptHtml(data),
    });

    console.log(`[EmailService] Receipt sent to ${data.applicantEmail} for application #${data.applicationId}`);
    return true;
  } catch (err) {
    console.error('[EmailService] Failed to send application receipt:', err);
    return false;
  }
}

/** Staff recipients for rental application PDF */
const RENTAL_PDF_STAFF_EMAILS = ['kcopropertiesllc@gmail.com','apply@kcoproperties.com'];///'apply@kcoproperties.com', 'kcopropertiesllc@gmail.com'

export interface RentalApplicationPdfEmailData {
  applicationId: number;
  applicantName: string;
  applicantEmail?: string | null;
  pdfBuffer: Buffer;
}

/**
 * Email the rental application PDF to KCO staff (fire-and-forget from submit).
 * Uses same SMTP as application receipt.
 */
export async function sendRentalApplicationPdfToStaff(data: RentalApplicationPdfEmailData): Promise<boolean> {
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn('[EmailService] Cannot send rental application PDF - SMTP not configured');
    return false;
  }

  try {
    const safeName = (data.applicantName || 'Applicant').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
    const filename = `KCO_Rental_Application_${data.applicationId}_${safeName}.pdf`;

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    await transporter.sendMail({
      from: SMTP_FROM,
      to: RENTAL_PDF_STAFF_EMAILS,
      subject: `New Rental Application Submitted — #${data.applicationId} — ${data.applicantName}`,
      html: `
        <p>A new rental application has been submitted.</p>
        <p><strong>Applicant:</strong> ${data.applicantName}</p>
        ${data.applicantEmail ? `<p><strong>Email:</strong> ${data.applicantEmail}</p>` : ''}
        <p><strong>Application ID:</strong> #${data.applicationId}</p>
        <p>The complete application form is attached as a PDF.</p>
      `.trim(),
      attachments: [
        { filename, content: data.pdfBuffer, contentType: 'application/pdf' },
      ],
    });

    console.log(`[EmailService] Rental application PDF sent to staff for application #${data.applicationId}`);
    return true;
  } catch (err) {
    console.error('[EmailService] Failed to send rental application PDF to staff:', err);
    return false;
  }
}

/**
 * Send resume link email (rental app feature)
 */
export async function sendResumeLink(data: ResumeLinkData): Promise<boolean> {
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn('[EmailService] Cannot send resume link - SMTP not configured');
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: SMTP_FROM,
      to: data.applicantEmail,
      subject: `Resume Your KCO Properties Application #${data.applicationId}`,
      html: buildResumeLinkHtml(data),
      text: `Dear ${data.applicantName},\n\nHere is your resume link for your KCO Properties rental application (#${data.applicationId}):\n\n${data.resumeUrl}\n\nKeep this link private — anyone with it can access your application.\n\nQuestions? Email clientcare@kcoproperties.com or call (901) 607-1891.\n\n© ${new Date().getFullYear()} KCO Properties, LLC`,
    });

    console.log(`[EmailService] Resume link sent to ${data.applicantEmail} for application #${data.applicationId}`);
    return true;
  } catch (err) {
    console.error('[EmailService] Failed to send resume link email:', err);
    return false;
  }
}

/**
 * Send admin payment notification email (rental app feature)
 */
export async function sendAdminPaymentNotification(data: AdminPaymentNotificationData): Promise<boolean> {
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn('[EmailService] Cannot send admin payment notification - SMTP not configured');
    return false;
  }

  const ADMIN_PAYMENT_EMAIL = process.env.ADMIN_PAYMENT_EMAIL || 'payment@kcoproperties.com';

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    const amountFormatted = `$${(data.paymentAmount / 100).toFixed(2)}`;

    await transporter.sendMail({
      from: SMTP_FROM,
      to: ADMIN_PAYMENT_EMAIL,
      subject: `[KCO Admin] Payment Received — ${amountFormatted} — Application #${data.applicationId} (${data.applicantName})`,
      text: buildAdminPaymentText(data),
      html: buildAdminPaymentHtml(data),
    });

    console.log(`[EmailService] Admin payment notification sent to ${ADMIN_PAYMENT_EMAIL} for application #${data.applicationId}`);
    return true;
  } catch (err) {
    console.error('[EmailService] Failed to send admin payment notification:', err);
    return false;
  }
}
