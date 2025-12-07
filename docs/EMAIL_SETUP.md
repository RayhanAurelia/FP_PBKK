# 📧 Email Setup Guide - JajalRecipes

## Permasalahan

Email tidak masuk setelah registrasi karena:

1. ❌ Email service tidak dipanggil di auth service
2. ❌ Konfigurasi email di `.env` masih menggunakan placeholder values

## ✅ Solusi yang Sudah Diterapkan

### 1. Integrasi Email Service ke Auth Module

- ✅ Import `EmailModule` ke `AuthModule`
- ✅ Inject `EmailService` ke `AuthService` constructor
- ✅ Panggil `sendWelcomeEmail()` setelah user berhasil register
- ✅ Non-blocking email send (tidak delay registrasi jika email gagal)

### 2. Perbaikan Environment Variables

- ✅ Ubah `SMTP_HOST` → `MAIL_HOST`
- ✅ Ubah `SMTP_USER` → `MAIL_USER`
- ✅ Ubah `SMTP_PASS` → `MAIL_PASSWORD`
- ✅ Ubah `SMTP_FROM` → `MAIL_FROM`

## 📝 Cara Setup Email (PENTING!)

### Option 1: Gmail (Recommended untuk Development)

#### Step 1: Aktifkan 2-Factor Authentication

1. Buka Google Account: https://myaccount.google.com/security
2. Pilih **Security** → **2-Step Verification**
3. Follow instruksi untuk enable 2FA

#### Step 2: Generate App Password

1. Buka: https://myaccount.google.com/apppasswords
2. Pilih **App**: Mail
3. Pilih **Device**: Other (Custom name)
4. Ketik nama: "JajalRecipes Backend"
5. Klik **Generate**
6. **COPY** password 16-digit yang muncul (format: `xxxx xxxx xxxx xxxx`)

#### Step 3: Update `.env` File

Edit file `backend/.env`:

```env
# ============================================================================
# EMAIL CONFIGURATION (Nodemailer)
# ============================================================================
MAIL_HOST="smtp.gmail.com"
MAIL_PORT=587
MAIL_SECURE=false
MAIL_USER="your-actual-email@gmail.com"     # ⚠️ GANTI dengan email Gmail Anda
MAIL_PASSWORD="xxxx xxxx xxxx xxxx"         # ⚠️ GANTI dengan App Password (16 digit)
MAIL_FROM="JajalRecipes <noreply@jajalrecipes.com>"
```

**⚠️ PENTING:**

- Gunakan **App Password**, bukan password Gmail biasa!
- Jangan commit file `.env` ke Git
- App Password format: 16 karakter dengan spasi (atau tanpa spasi)

---

### Option 2: Mailtrap (Recommended untuk Testing)

Mailtrap adalah fake SMTP server untuk testing email tanpa mengirim ke email asli.

#### Step 1: Daftar Mailtrap

1. Buka: https://mailtrap.io
2. Sign up (gratis)
3. Pilih **Email Testing** → **Inboxes**
4. Klik inbox Anda

#### Step 2: Copy SMTP Credentials

Di tab **SMTP Settings**, copy:

- Host
- Port
- Username
- Password

#### Step 3: Update `.env` File

```env
MAIL_HOST="sandbox.smtp.mailtrap.io"
MAIL_PORT=2525
MAIL_SECURE=false
MAIL_USER="your-mailtrap-username"          # ⚠️ GANTI dengan Mailtrap username
MAIL_PASSWORD="your-mailtrap-password"      # ⚠️ GANTI dengan Mailtrap password
MAIL_FROM="JajalRecipes <noreply@jajalrecipes.com>"
```

---

### Option 3: SendGrid (Recommended untuk Production)

#### Step 1: Daftar SendGrid

1. Buka: https://sendgrid.com
2. Sign up (gratis 100 emails/day)
3. Verify email address
4. Setup sender authentication

#### Step 2: Create API Key

1. Go to **Settings** → **API Keys**
2. Klik **Create API Key**
3. Pilih **Full Access** atau **Restricted Access** (Mail Send only)
4. Copy API Key (hanya muncul 1x!)

#### Step 3: Update `.env` File

```env
MAIL_HOST="smtp.sendgrid.net"
MAIL_PORT=587
MAIL_SECURE=false
MAIL_USER="apikey"                          # ⚠️ HARUS "apikey" (literal)
MAIL_PASSWORD="SG.xxxxxxxxxxxxxxxxxxxxx"    # ⚠️ GANTI dengan SendGrid API Key
MAIL_FROM="JajalRecipes <noreply@jajalrecipes.com>"
```

---

## 🧪 Testing Email

### 1. Restart Backend Server

Setelah update `.env`, restart backend:

```bash
cd backend
pnpm run start:dev
```

### 2. Test Registration

1. Buka frontend: http://localhost:3001/register
2. Register user baru dengan email valid
3. Check:
   - **Gmail**: Check inbox/spam folder
   - **Mailtrap**: Check Mailtrap inbox
   - **SendGrid**: Check Activity feed

### 3. Check Backend Logs

Backend akan log:

```
✅ Success: "Welcome email sent to user@example.com"
❌ Error: "Failed to send welcome email: ..."
```

---

## 📊 Email Template Preview

Email yang dikirim menggunakan Netflix-style template:

**Subject:** 🎉 Welcome to JajalRecipes!

**Content:**

- Welcome message dengan nama user
- List fitur platform
- CTA button "Explore Recipes"
- Footer dengan branding

---

## 🔧 Troubleshooting

### Email Tidak Terkirim

#### 1. Check Environment Variables

```bash
# Pastikan tidak ada typo
grep MAIL_ backend/.env
```

#### 2. Check Backend Logs

Look for errors:

```
Failed to send welcome email: Invalid login: 535 Authentication failed
```

#### 3. Common Errors & Solutions

**Error: "Invalid login: 535"**

- ❌ Password salah
- ✅ Pastikan gunakan App Password, bukan password biasa (Gmail)
- ✅ Copy-paste App Password exactly (no extra spaces)

**Error: "Connection timeout"**

- ❌ SMTP host/port salah
- ✅ Check `MAIL_HOST` dan `MAIL_PORT` di `.env`
- ✅ Pastikan tidak ada firewall blocking port 587

**Error: "self signed certificate"**

- ❌ SSL/TLS issue
- ✅ Set `MAIL_SECURE=false` untuk port 587
- ✅ Set `MAIL_SECURE=true` hanya untuk port 465

**Error: "Recipient address rejected"**

- ❌ Email format invalid atau blocked
- ✅ Pastikan email format valid
- ✅ Check spam/junk folder

### Email Masuk ke Spam

1. **Gmail:** Tandai sebagai "Not Spam"
2. **Production:** Setup proper SPF/DKIM/DMARC records
3. **SendGrid:** Complete sender authentication

---

## 🚀 Production Checklist

Sebelum deploy ke production:

- [ ] Ganti `MAIL_USER` dan `MAIL_PASSWORD` dengan credentials production
- [ ] Gunakan SendGrid atau email service profesional (bukan Gmail personal)
- [ ] Setup SPF, DKIM, dan DMARC records
- [ ] Verify sender domain
- [ ] Update `MAIL_FROM` dengan domain Anda
- [ ] Update URL di email template dari `localhost` ke domain production
- [ ] Test email di multiple email providers (Gmail, Outlook, Yahoo)
- [ ] Setup email monitoring/logging
- [ ] Add unsubscribe link (jika required)

---

## 📚 Resources

- [Gmail App Passwords](https://myaccount.google.com/apppasswords)
- [Mailtrap Docs](https://mailtrap.io/docs/)
- [SendGrid Docs](https://docs.sendgrid.com/)
- [Nodemailer Docs](https://nodemailer.com/about/)

---

## ✅ Verification

Email integration berhasil jika:

1. ✅ User register → email welcome masuk
2. ✅ Backend log: "Welcome email sent to..."
3. ✅ Email template tampil dengan benar (Netflix-style)
4. ✅ CTA button "Explore Recipes" bisa diklik

---

**Last Updated:** December 7, 2025
**Status:** ✅ Implemented & Ready to Use
