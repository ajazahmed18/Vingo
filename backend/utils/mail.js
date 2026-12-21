import nodemailer from "nodemailer";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();
// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  port: 465,
  secure: true, // use SSL/TLS
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 20_000,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendOtpEmail = async (to, otp) => {
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey) {
        const from = process.env.RESEND_FROM_EMAIL;
        if (!from) {
            throw new Error("RESEND_FROM_EMAIL must be set when RESEND_API_KEY is configured.");
        }

        await axios.post("https://api.resend.com/emails", {
            from,
            to: [to],
            subject: "Your OTP for Password Reset",
            text: `Your OTP for password reset is: ${otp}. It will expire in 10 minutes.`
        }, {
            headers: {
                Authorization: `Bearer ${resendApiKey}`,
                "Content-Type": "application/json"
            },
            timeout: 15000
        });
        return;
    }

    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        throw new Error("Set RESEND_API_KEY and RESEND_FROM_EMAIL, or SMTP_USER and SMTP_PASS, to send OTP emails.");
    }

    await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: to,
        subject: "Your OTP for Password Reset",
        text: `Your OTP for password reset is: ${otp}. It will expire in 10 minutes.`,
    });
}
