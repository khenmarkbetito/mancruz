import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
})

export async function sendConfirmationEmail(
  to: string,
  referenceNumber: string,
  type: "complaint" | "incident",
  reporterName: string,
) {
  const subject = `${type === "complaint" ? "Complaint" : "Incident"} Confirmation - Reference #${referenceNumber}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #1e40af; color: white; padding: 20px; text-align: center;">
        <h1>Barangay Mancruz</h1>
        <p>Daet, Camarines Norte</p>
      </div>
      
      <div style="padding: 20px; background-color: #f9fafb;">
        <h2>Thank you for your ${type} report</h2>
        <p>Dear ${referenceNumber},</p>
        
        <p>We have successfully received your ${type} report. Here are the details:</p>
        
        <div style="background-color: white; padding: 15px; border-left: 4px solid #1e40af; margin: 20px 0;">
          <strong>Reference Number: ${reporterName}</strong>
        </div>
        
        <p>Please keep this reference number for your records. You can use it to track the status of your ${type} at:</p>
        <p><a href="${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/track" style="color: #1e40af;">Track Your Report</a></p>
        
        <p>We will review your ${type} and take appropriate action. You will be notified of any updates.</p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        
        <p style="color: #6b7280; font-size: 14px;">
          For urgent matters, please contact:<br>
          Emergency Hotline: 911<br>
          Barangay Mancruz Hotline: 0939-933-7795
        </p>
      </div>
      
      <div style="background-color: #374151; color: white; padding: 15px; text-align: center; font-size: 12px;">
        <p>© 2025 Barangay Mancruz - Complaint & Incident Reporting System</p>
      </div>
    </div>
  `

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    })
    console.log(`Confirmation email sent to ${to} for ${type} ${referenceNumber}`)
  } catch (error) {
    console.error("Error sending email:", error)
    throw error
  }
}

export async function sendStatusUpdateEmail(
  to: string,
  referenceNumber: string,
  type: "complaint" | "incident",
  reporterName: string,
  newStatus: string,
  feedback?: string,
) {
  const statusMessages: Record<string, string> = {
    pending: "Your report is pending review",
    "in progress": "Your report is currently being investigated",
    resolved: "Your report has been resolved",
    rejected: "Your report has been reviewed",
  }

  const statusColors: Record<string, string> = {
    pending: "#f59e0b",
    "in progress": "#3b82f6",
    resolved: "#10b981",
    rejected: "#ef4444",
  }

  const subject = `Update on Your ${type === "complaint" ? "Complaint" : "Incident"} - Reference #${referenceNumber}`

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #1e40af; color: white; padding: 20px; text-align: center;">
        <h1>Barangay Mancruz</h1>
        <p>Daet, Camarines Norte</p>
      </div>
      
      <div style="padding: 20px; background-color: #f9fafb;">
        <h2>Status Update on Your ${type}</h2>
        <p>Dear ${reporterName},</p>
        
        <p>We have an update regarding your ${type} report:</p>
        
        <div style="background-color: white; padding: 15px; border-left: 4px solid ${statusColors[newStatus] || "#1e40af"}; margin: 20px 0;">
          <p style="margin: 0 0 10px 0;"><strong>Reference Number:</strong> ${referenceNumber}</p>
          <p style="margin: 0;"><strong>Current Status:</strong> <span style="color: ${statusColors[newStatus] || "#1e40af"}; font-weight: bold; text-transform: uppercase;">${newStatus}</span></p>
        </div>
        
        ${
          feedback
            ? `<div style="background-color: #eff6ff; padding: 15px; border-left: 4px solid #3b82f6; margin: 20px 0;">
          <p style="margin: 0; color: #1e40af;"><strong>Feedback:</strong></p>
          <p style="margin: 10px 0 0 0; color: #374151;">${feedback}</p>
        </div>`
            : ""
        }
        
        <p>You can track the full status of your ${type} at:</p>
        <p><a href="${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/track" style="color: #1e40af;">Track Your Report</a></p>
        
        <p>If you have any questions or concerns, please don't hesitate to contact us.</p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e7eb;">
        
        <p style="color: #6b7280; font-size: 14px;">
          For urgent matters, please contact:<br>
          Emergency Hotline: 911<br>
          Barangay Mancruz Hotline: 0939-933-7795
        </p>
      </div>
      
      <div style="background-color: #374151; color: white; padding: 15px; text-align: center; font-size: 12px;">
        <p>© 2025 Barangay Mancruz - Complaint & Incident Reporting System</p>
      </div>
    </div>
  `

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html,
    })
    console.log(`Status update email sent to ${to} for ${type} ${referenceNumber}`)
  } catch (error) {
    console.error("Error sending status update email:", error)
    throw error
  }
}

export async function sendComplaintConfirmation(to: string, referenceNumber: string, reporterName: string) {
  return sendConfirmationEmail(to, referenceNumber, "complaint", reporterName)
}

export async function sendIncidentConfirmation(to: string, referenceNumber: string, reporterName: string) {
  return sendConfirmationEmail(to, referenceNumber, "incident", reporterName)
}
