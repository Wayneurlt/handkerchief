import { defineEventHandler, createError, readBody } from 'h3'

export default defineEventHandler(async (event) => {
  try {
    // useRuntimeConfig is auto-imported in Nuxt 3
    const config = useRuntimeConfig()
    const recipientEmail = config.emailRecipient || process.env.EMAIL_RECIPIENT || 'wayneurlt@gmail.com'
    const resendApiKey = config.resendApiKey || process.env.RESEND_API_KEY || ''
    
    // Get the request body
    const body = await readBody(event)
    const message = body.message || '🎉 Serah said YES to being my Valentine! 💕✨'
    
    if (!resendApiKey) {
      // Fallback: Just log the message
      console.log('📧 Email would be sent to:', recipientEmail)
      console.log('📧 Message:', message)
      console.log('⚠️  Add RESEND_API_KEY to .env to enable email sending')
      return {
        success: true,
        message: 'Email notification logged (add RESEND_API_KEY to .env to enable)',
        recipient: recipientEmail
      }
    }
    
    // Use Resend API (simple, no templates needed)
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`
      },
      body: JSON.stringify({
        from: 'Valentine Proposal <onboarding@resend.dev>',
        to: recipientEmail,
        subject: '🎉 Serah said YES! 💕',
        html: `<p>${message}</p><p>This is an automated notification from your Valentine's proposal website.</p>`,
        text: `${message}\n\nThis is an automated notification from your Valentine's proposal website.`
      })
    })
    
    const responseText = await response.text()
    
    if (!response.ok) {
      console.error('Resend API Error:', responseText)
      throw createError({
        statusCode: response.status,
        statusMessage: `Email API error: ${responseText}`
      })
    }
    
    let responseData
    try {
      responseData = JSON.parse(responseText)
    } catch {
      responseData = { text: responseText }
    }
    
    console.log('✅ Email sent successfully to:', recipientEmail)
    
    return {
      success: true,
      message: 'Email sent successfully!',
      data: responseData
    }
  } catch (error: any) {
    console.error('Error sending email:', error)
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.message || 'Failed to send email'
    })
  }
})
