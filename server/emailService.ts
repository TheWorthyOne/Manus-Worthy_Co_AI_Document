import { randomBytes } from "crypto";

/**
 * Email service for sending documents to clients
 * Note: This is a simplified implementation. In production, you would integrate with
 * a proper email service provider like SendGrid, AWS SES, or Postmark.
 */

export interface SendEmailParams {
  to: string;
  toName?: string;
  cc?: string[];
  bcc?: string[];
  subject: string;
  message: string;
  documentUrl: string;
  documentName: string;
  trackingId: string;
}

export interface EmailSendResult {
  success: boolean;
  trackingId: string;
  error?: string;
}

/**
 * Generate a unique tracking ID for email tracking
 */
export function generateTrackingId(): string {
  return randomBytes(16).toString("hex");
}

/**
 * Send an email with a document attachment
 * 
 * In a production environment, this would integrate with a real email service.
 * For now, we'll simulate sending and return success.
 */
export async function sendDocumentEmail(
  params: SendEmailParams
): Promise<EmailSendResult> {
  try {
    // In production, you would:
    // 1. Connect to email service provider (SendGrid, AWS SES, etc.)
    // 2. Construct HTML email template
    // 3. Add tracking pixel for open tracking
    // 4. Add tracked links for click tracking
    // 5. Send the email
    // 6. Return the result

    // For now, we'll simulate a successful send
    console.log("[Email Service] Sending email:", {
      to: params.to,
      subject: params.subject,
      trackingId: params.trackingId,
    });

    // Simulate email sending delay
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Simulate 95% success rate
    const success = Math.random() > 0.05;

    if (!success) {
      return {
        success: false,
        trackingId: params.trackingId,
        error: "Failed to send email - simulated error",
      };
    }

    return {
      success: true,
      trackingId: params.trackingId,
    };
  } catch (error) {
    console.error("[Email Service] Error sending email:", error);
    return {
      success: false,
      trackingId: params.trackingId,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Generate HTML email template for document delivery
 */
export function generateEmailHTML(params: {
  recipientName?: string;
  senderName: string;
  message: string;
  documentName: string;
  documentUrl: string;
  trackingId: string;
}): string {
  const greeting = params.recipientName
    ? `Hi ${params.recipientName},`
    : "Hello,";

  // Add tracking pixel (1x1 transparent image)
  const trackingPixelUrl = `${process.env.VITE_APP_URL || "https://freelanceai-afrdaotc.manus.space"}/api/email/track/open/${params.trackingId}`;

  // Add tracked document link
  const trackedDocumentUrl = `${process.env.VITE_APP_URL || "https://freelanceai-afrdaotc.manus.space"}/api/email/track/click/${params.trackingId}?url=${encodeURIComponent(params.documentUrl)}`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${params.documentName}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #92400e 0%, #d97706 100%);
      color: white;
      padding: 30px;
      border-radius: 8px 8px 0 0;
      text-align: center;
    }
    .content {
      background: #fff;
      padding: 30px;
      border: 1px solid #e5e7eb;
      border-top: none;
    }
    .message {
      background: #f9fafb;
      padding: 20px;
      border-left: 4px solid #d97706;
      margin: 20px 0;
      white-space: pre-wrap;
    }
    .button {
      display: inline-block;
      background: #d97706;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 6px;
      margin: 20px 0;
      font-weight: 600;
    }
    .button:hover {
      background: #b45309;
    }
    .footer {
      background: #f9fafb;
      padding: 20px;
      border: 1px solid #e5e7eb;
      border-top: none;
      border-radius: 0 0 8px 8px;
      text-align: center;
      font-size: 14px;
      color: #6b7280;
    }
    .logo {
      font-size: 24px;
      font-weight: bold;
      margin-bottom: 10px;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">Worthy & Co.</div>
    <p style="margin: 0; opacity: 0.9;">Professional Document Delivery</p>
  </div>
  
  <div class="content">
    <p>${greeting}</p>
    
    <p>${params.senderName} has sent you a document:</p>
    
    <div class="message">${params.message}</div>
    
    <p><strong>Document:</strong> ${params.documentName}</p>
    
    <center>
      <a href="${trackedDocumentUrl}" class="button">View Document</a>
    </center>
    
    <p style="margin-top: 30px; font-size: 14px; color: #6b7280;">
      This document was generated using Worthy & Co., the AI-powered document generation platform.
    </p>
  </div>
  
  <div class="footer">
    <p style="margin: 0;">
      Sent via <a href="https://freelanceai-afrdaotc.manus.space" style="color: #d97706; text-decoration: none;">Worthy & Co.</a>
    </p>
    <p style="margin: 10px 0 0 0; font-size: 12px;">
      Professional Documents in Seconds
    </p>
  </div>
  
  <!-- Tracking pixel -->
  <img src="${trackingPixelUrl}" width="1" height="1" style="display:none;" alt="" />
</body>
</html>
  `.trim();
}

/**
 * Generate plain text version of email
 */
export function generateEmailText(params: {
  recipientName?: string;
  senderName: string;
  message: string;
  documentName: string;
  documentUrl: string;
}): string {
  const greeting = params.recipientName
    ? `Hi ${params.recipientName},`
    : "Hello,";

  return `
${greeting}

${params.senderName} has sent you a document:

${params.message}

Document: ${params.documentName}

View Document: ${params.documentUrl}

---
This document was generated using Worthy & Co., the AI-powered document generation platform.
Visit: https://freelanceai-afrdaotc.manus.space
  `.trim();
}
