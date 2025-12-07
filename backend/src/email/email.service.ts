import { Injectable, Logger } from "@nestjs/common";
import * as nodemailer from "nodemailer";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {
    // Skip email setup in test environment to avoid rate limiting
    const isTestEnv = this.configService.get("NODE_ENV") === "test";

    if (!isTestEnv) {
      this.transporter = nodemailer.createTransport({
        host: this.configService.get("MAIL_HOST") || "smtp.gmail.com",
        port: parseInt(this.configService.get("MAIL_PORT") || "587"),
        secure: this.configService.get("MAIL_SECURE") === "true" || false, // true for 465, false for other ports
        auth: {
          user: this.configService.get("MAIL_USER"),
          pass: this.configService.get("MAIL_PASSWORD"),
        },
      });
    }
  }

  private getNetflixTemplate(
    title: string,
    content: string,
    ctaText?: string,
    ctaLink?: string
  ): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title}</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Arial', sans-serif; background-color: #000;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #000;">
          <tr>
            <td align="center" style="padding: 40px 20px;">
              <table width="600" cellpadding="0" cellspacing="0" style="background-color: #1a1a1a; border-radius: 8px; overflow: hidden;">
                <!-- Header -->
                <tr>
                  <td style="background: linear-gradient(135deg, #E50914 0%, #b20710 100%); padding: 30px; text-align: center;">
                    <h1 style="margin: 0; color: #fff; font-size: 32px; font-weight: bold; letter-spacing: 2px;">
                      JAJALRECIPES
                    </h1>
                  </td>
                </tr>
                
                <!-- Content -->
                <tr>
                  <td style="padding: 40px 30px; color: #fff;">
                    ${content}
                  </td>
                </tr>
                
                ${
                  ctaText && ctaLink
                    ? `
                <!-- CTA Button -->
                <tr>
                  <td style="padding: 0 30px 40px; text-align: center;">
                    <a href="${ctaLink}" style="display: inline-block; background-color: #E50914; color: #fff; text-decoration: none; padding: 15px 40px; border-radius: 6px; font-weight: bold; font-size: 16px;">
                      ${ctaText}
                    </a>
                  </td>
                </tr>
                `
                    : ""
                }
                
                <!-- Footer -->
                <tr>
                  <td style="background-color: #0a0a0a; padding: 20px 30px; text-align: center; border-top: 1px solid #2a2a2a;">
                    <p style="margin: 0 0 10px 0; color: #888; font-size: 14px;">
                      © 2025 JajalRecipes. All rights reserved.
                    </p>
                    <p style="margin: 0; color: #666; font-size: 12px;">
                      The Recipe People Can Rely On
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;
  }

  async sendWelcomeEmail(email: string, username: string): Promise<void> {
    // Skip sending email in test environment
    const isTestEnv = this.configService.get("NODE_ENV") === "test";
    if (isTestEnv) {
      this.logger.log(`[TEST MODE] Skipped sending welcome email to ${email}`);
      return;
    }

    try {
      const content = `
        <h2 style="color: #E50914; margin-top: 0;">Welcome to JajalRecipes, ${username}!</h2>
        <p style="font-size: 16px; line-height: 1.6; color: #ccc;">
          Thank you for joining our community of food lovers! We're excited to have you on board.
        </p>
        <p style="font-size: 16px; line-height: 1.6; color: #ccc;">
          With JajalRecipes, you can:
        </p>
        <ul style="font-size: 16px; line-height: 1.8; color: #ccc;">
          <li>Discover thousands of delicious recipes</li>
          <li>Create and share your own recipes</li>
          <li>Shop for ingredients and cooking tools</li>
          <li>Connect with other food enthusiasts</li>
        </ul>
        <p style="font-size: 16px; line-height: 1.6; color: #ccc;">
          Start exploring now and find your next favorite dish!
        </p>
      `;

      await this.transporter.sendMail({
        from:
          this.configService.get("MAIL_FROM") ||
          '"JajalRecipes" <noreply@jajalrecipes.com>',
        to: email,
        subject: "🎉 Welcome to JajalRecipes!",
        html: this.getNetflixTemplate(
          "Welcome to JajalRecipes",
          content,
          "Explore Recipes",
          "http://localhost:3001/all_recipes"
        ),
      });

      this.logger.log(`Welcome email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${email}:`, error);
      // Don't throw error to prevent registration failure
    }
  }

  async sendOrderDeliveredEmail(
    email: string,
    username: string,
    orderId: string,
    orderItems: any[],
    totalAmount: number
  ): Promise<void> {
    // Skip sending email in test environment
    const isTestEnv = this.configService.get("NODE_ENV") === "test";
    if (isTestEnv) {
      this.logger.log(
        `[TEST MODE] Skipped sending order delivered email to ${email}`
      );
      return;
    }

    try {
      const itemsList = orderItems
        .map(
          (item) => `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #2a2a2a; color: #ccc;">
              ${item.product?.name || "Product"}
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #2a2a2a; color: #ccc; text-align: center;">
              ${item.quantity}
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #2a2a2a; color: #ccc; text-align: right;">
              Rp ${item.price.toLocaleString()}
            </td>
          </tr>
        `
        )
        .join("");

      const content = `
        <h2 style="color: #E50914; margin-top: 0;">Your Order Has Been Delivered! 🎉</h2>
        <p style="font-size: 16px; line-height: 1.6; color: #ccc;">
          Hi ${username},
        </p>
        <p style="font-size: 16px; line-height: 1.6; color: #ccc;">
          Great news! Your order <strong style="color: #E50914;">#${orderId}</strong> has been successfully delivered.
        </p>
        
        <h3 style="color: #fff; margin-top: 30px; margin-bottom: 15px;">Order Summary</h3>
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0a0a0a; border-radius: 6px; overflow: hidden;">
          <thead>
            <tr style="background-color: #2a2a2a;">
              <th style="padding: 12px; text-align: left; color: #fff; font-weight: 600;">Product</th>
              <th style="padding: 12px; text-align: center; color: #fff; font-weight: 600;">Qty</th>
              <th style="padding: 12px; text-align: right; color: #fff; font-weight: 600;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsList}
            <tr>
              <td colspan="2" style="padding: 15px; text-align: right; color: #fff; font-weight: bold;">
                Total:
              </td>
              <td style="padding: 15px; text-align: right; color: #E50914; font-weight: bold; font-size: 18px;">
                Rp ${totalAmount.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>
        
        <p style="font-size: 16px; line-height: 1.6; color: #ccc; margin-top: 30px;">
          We hope you enjoy your purchase! If you have any questions or concerns, please don't hesitate to contact us.
        </p>
      `;

      await this.transporter.sendMail({
        from:
          this.configService.get("MAIL_FROM") ||
          '"JajalRecipes" <noreply@jajalrecipes.com>',
        to: email,
        subject: `📦 Order #${orderId} Delivered Successfully!`,
        html: this.getNetflixTemplate(
          "Order Delivered",
          content,
          "View Order Details",
          `http://localhost:3001/orders/${orderId}`
        ),
      });

      this.logger.log(
        `Order delivered email sent to ${email} for order ${orderId}`
      );
    } catch (error) {
      this.logger.error(
        `Failed to send order delivered email to ${email}:`,
        error
      );
      // Don't throw error to prevent order update failure
    }
  }
}
