# Simple Email Setup - 2 Minutes

## Step 1: Get Free API Key (1 minute)

1. Go to **[https://resend.com](https://resend.com)**
2. Click **"Sign Up"** (free account)
3. Verify your email
4. Go to **"API Keys"** in dashboard
5. Click **"Create API Key"**
6. Copy the API key (starts with `re_`)

## Step 2: Add to .env (30 seconds)

Open your `.env` file and add:

```env
RESEND_API_KEY=re_your_api_key_here
```

Replace `re_your_api_key_here` with the API key you copied.

## Step 3: Restart Server (30 seconds)

1. Stop your server (Ctrl+C)
2. Run: `npm run dev`
3. Done! ✅

## Test It

1. Go to your proposal page
2. Click "Yes"
3. Check your email at **wayneurlt@gmail.com**

That's it! No templates, no complex setup. Just one API key.

---

## Troubleshooting

- **Not receiving emails?** Check spam folder
- **API key error?** Make sure you copied the full key (starts with `re_`)
- **Still not working?** Check server console for error messages
