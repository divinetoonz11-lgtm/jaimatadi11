// ✅ VERIFY EMAIL TEMPLATE (NEW)
export const verifyEmailTemplate = (link) => `
  <h2>Next Erra Group Pvt Ltd</h2>
  <p>Welcome! Please verify your account by clicking the button below:</p>
  <a href="${link}" style="padding:10px 20px;background:#28a745;color:#fff;text-decoration:none;border-radius:5px;">
    Verify Account
  </a>
  <p>This link is valid for a limited time.</p>
`;


// ✅ WELCOME TEMPLATE (UNCHANGED but better)
export const welcomeTemplate = (username) => `
  <h2>Welcome to Next Erra Group Pvt Ltd 🎉</h2>
  <p>Your account has been successfully verified.</p>
  <p><b>Email:</b> ${username}</p>
  <p>You can now login and start using your account.</p>
`;


// ✅ RESET PASSWORD TEMPLATE (same)
export const resetPasswordTemplate = (link) => `
  <h2>Next Erra Group Pvt Ltd</h2>
  <p>Click below to reset your password:</p>
  <a href="${link}">Reset Password</a>
`;