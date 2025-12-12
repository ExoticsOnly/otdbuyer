export const followUpReminderTemplate = ({
  userName,
  leadName,
  leadEmail,
  leadPhone,
  followUpMethod,
  note,
  followUpDate,
  carInfo,
}: {
  userName: string;
  leadName: string;
  leadEmail: string;
  leadPhone?: string;
  followUpMethod: string;
  note?: string;
  followUpDate: string;
  carInfo?: {
    year?: number;
    make?: string;
    model?: string;
  };
}) => {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Follow-Up Reminder</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      margin: 0;
      padding: 0;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 600px;
      margin: 20px auto;
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .header {
      background: linear-gradient(135deg, #008CFF 0%, #0077E6 100%);
      color: white;
      padding: 30px 20px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
    }
    .header p {
      margin: 8px 0 0;
      opacity: 0.9;
      font-size: 14px;
    }
    .content {
      padding: 30px;
    }
    .greeting {
      font-size: 18px;
      margin-bottom: 20px;
      color: #2E2E2E;
    }
    .info-box {
      background: #F9FAFB;
      border-left: 4px solid #008CFF;
      padding: 20px;
      margin: 20px 0;
      border-radius: 6px;
    }
    .info-row {
      display: flex;
      margin-bottom: 12px;
      align-items: flex-start;
    }
    .info-row:last-child {
      margin-bottom: 0;
    }
    .info-label {
      font-weight: 600;
      color: #2E2E2E;
      min-width: 140px;
    }
    .info-value {
      color: #555;
    }
    .car-info {
      background: #EEF2FF;
      border-left: 4px solid #6366F1;
      padding: 15px;
      margin: 20px 0;
      border-radius: 6px;
      font-size: 16px;
      font-weight: 600;
      color: #2E2E2E;
    }
    .note-box {
      background: #FFFBEB;
      border-left: 4px solid #F59E0B;
      padding: 15px;
      margin: 20px 0;
      border-radius: 6px;
    }
    .note-label {
      font-weight: 600;
      color: #92400E;
      margin-bottom: 8px;
    }
    .note-text {
      color: #78350F;
      font-style: italic;
    }
    .cta-button {
      display: inline-block;
      background: #008CFF;
      color: white !important;
      padding: 14px 28px;
      text-decoration: none;
      border-radius: 30px;
      font-weight: 600;
      margin: 20px 0;
      transition: background 0.3s;
    }
    .cta-button:hover {
      background: #0077E6;
    }
    .footer {
      background: #F9FAFB;
      padding: 20px;
      text-align: center;
      font-size: 13px;
      color: #666;
      border-top: 1px solid #E5E7EB;
    }
    .footer p {
      margin: 5px 0;
    }
    .divider {
      height: 1px;
      background: #E5E7EB;
      margin: 20px 0;
    }
    @media only screen and (max-width: 600px) {
      .container {
        margin: 0;
        border-radius: 0;
      }
      .content {
        padding: 20px;
      }
      .info-row {
        flex-direction: column;
      }
      .info-label {
        margin-bottom: 4px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔔 Follow-Up Reminder</h1>
      <p>Time to connect with your lead</p>
    </div>
    
    <div class="content">
      <div class="greeting">Hi ${userName},</div>
      
      <p>This is your scheduled reminder to follow up with a lead today.</p>
      
      ${carInfo?.year && carInfo?.make && carInfo?.model ? `
        <div class="car-info">
          🚗 ${carInfo.year} ${carInfo.make} ${carInfo.model}
        </div>
      ` : ''}
      
      <div class="info-box">
        <div class="info-row">
          <span class="info-label">Lead Name:</span>
          <span class="info-value">${leadName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email:</span>
          <span class="info-value">${leadEmail}</span>
        </div>
        ${leadPhone ? `
          <div class="info-row">
            <span class="info-label">Phone:</span>
            <span class="info-value">${leadPhone}</span>
          </div>
        ` : ''}
        <div class="info-row">
          <span class="info-label">Follow-up Method:</span>
          <span class="info-value">${followUpMethod}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Scheduled Date:</span>
          <span class="info-value">${followUpDate}</span>
        </div>
      </div>
      
      ${note ? `
        <div class="note-box">
          <div class="note-label">📝 Your Notes:</div>
          <div class="note-text">${note}</div>
        </div>
      ` : ''}
      
      <div class="divider"></div>
      
      <p style="margin-bottom: 10px;">Ready to reach out? Access your leads dashboard to take action.</p>
      
      <center>
        <a href="${process.env.SITE_URL}/dealer/leads" class="cta-button">
          View Leads Dashboard →
        </a>
      </center>
    </div>
    
    <div class="footer">
      <p>You're receiving this email because you scheduled a follow-up reminder on LeadCentral.</p>
      <p>&copy; ${new Date().getFullYear()} LeadCentral. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
  `;
};
