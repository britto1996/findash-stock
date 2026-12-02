import nodemailer from "nodemailer";
import { NEWS_SUMMARY_EMAIL_TEMPLATE, WELCOME_EMAIL_TEMPLATE } from "./templates";

export const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.NODEMAILER_EMAIL!,
        pass: process.env.NODEMAILER_PASSWORD!
    }
})

export const sendWelcomeEmail = async ({ email, name, intro }: WelcomeEmailData) => {
    const htmlTemplate = WELCOME_EMAIL_TEMPLATE.replace("{{name}}", name).replace("{{intro}}", intro);

    const mailOptions = {
        from: `Findash - ${process.env.NODEMAILER_EMAIL!}`,
        to: email,
        subject: `Welcome to Findash - Your stock market toolkit is ready!`,
        text: "Thanks for joining Findash",
        html: htmlTemplate
    }
    await transporter.sendMail(mailOptions);
}

export const summarizeNews = async ({ email, date, newsContent }: { email: string; date: string; newsContent: string }) => {
    const htmlTemplate = NEWS_SUMMARY_EMAIL_TEMPLATE
        .replace("{{date}}", date)
        .replace("{{newsContent}}", newsContent);

    const mailOptions = {
        from: `Findash - ${process.env.NODEMAILER_EMAIL!}`,
        to: email,
        subject: `Market News Summary Today - ${date}`,
        text: "Here is your latest news summary from Findash",
        html: htmlTemplate
    };

    await transporter.sendMail(mailOptions);
};