import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const envPath = path.join(__dirname, '.env')
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8')
  envContent.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const [key, ...valueParts] = trimmed.split('=')
    if (!key) return
    const value = valueParts.join('=').trim()
    if (process.env[key] === undefined) {
      process.env[key] = value
    }
  })
}

const PORT = Number(process.env.API_PORT || 5174)
const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN
const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET
const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID
const DISCORD_REDIRECT_URI = process.env.DISCORD_REDIRECT_URI || 'http://localhost:5173/auth/discord/callback'
const REQUIRED_ADMIN_ROLE = '1500117816798613715'

const defaultHeaders = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

const server = http.createServer(async (req, res) => {
  Object.entries(defaultHeaders).forEach(([key, value]) => res.setHeader(key, value))

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  const url = new URL(req.url || '', `http://${req.headers.host}`)

  if (url.pathname === '/api/discord/callback') {
    const code = url.searchParams.get('code')
    if (!code) {
      res.writeHead(400)
      res.end(JSON.stringify({ success: false, error: 'Missing code parameter' }))
      return
    }

    if (!DISCORD_BOT_TOKEN || !DISCORD_GUILD_ID || !DISCORD_CLIENT_ID || !DISCORD_CLIENT_SECRET) {
      res.writeHead(500)
      res.end(
        JSON.stringify({
          success: false,
          error:
            'Discord callback verification is not configured. Set DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, and DISCORD_GUILD_ID.',
        }),
      )
      return
    }

    try {
      const tokenExchange = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: DISCORD_CLIENT_ID,
          client_secret: DISCORD_CLIENT_SECRET,
          grant_type: 'authorization_code',
          code,
          redirect_uri: DISCORD_REDIRECT_URI,
          scope: 'identify',
        }),
      })

      if (!tokenExchange.ok) {
        const text = await tokenExchange.text()
        res.writeHead(tokenExchange.status)
        res.end(JSON.stringify({ success: false, error: 'Discord token exchange failed', details: text }))
        return
      }

      const tokenData = await tokenExchange.json()
      const accessToken = tokenData.access_token
      if (!accessToken) {
        res.writeHead(500)
        res.end(JSON.stringify({ success: false, error: 'Discord token exchange returned no access token' }))
        return
      }

      const identityResponse = await fetch('https://discord.com/api/users/@me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      })

      if (!identityResponse.ok) {
        const text = await identityResponse.text()
        res.writeHead(identityResponse.status)
        res.end(JSON.stringify({ success: false, error: 'Discord identity lookup failed', details: text }))
        return
      }

      const user = await identityResponse.json()

      const discordResponse = await fetch(
        `https://discord.com/api/v10/guilds/${DISCORD_GUILD_ID}/members/${user.id}`,
        {
          headers: {
            Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
          },
        },
      )

      if (discordResponse.status === 404) {
        res.writeHead(404)
        res.end(JSON.stringify({ success: false, error: 'Guild member not found' }))
        return
      }

      if (!discordResponse.ok) {
        const text = await discordResponse.text()
        res.writeHead(discordResponse.status)
        res.end(JSON.stringify({ success: false, error: 'Discord API error', details: text }))
        return
      }

      const member = await discordResponse.json()
      const roles = Array.isArray(member.roles) ? member.roles : []
      res.writeHead(200)
      res.end(
        JSON.stringify({
          success: true,
          userId: user.id,
          username: `${user.username}#${user.discriminator}`,
          admin: roles.some((role) => String(role) === REQUIRED_ADMIN_ROLE),
          roles,
        }),
      )
    } catch (error) {
      res.writeHead(500)
      res.end(JSON.stringify({ success: false, error: 'Discord callback failed', details: error.message }))
    }

    return
  }

  if (url.pathname === '/api/discord/member') {
    const userId = url.searchParams.get('userId')
    if (!userId) {
      res.writeHead(400)
      res.end(JSON.stringify({ success: false, error: 'Missing userId parameter' }))
      return
    }

    if (!DISCORD_BOT_TOKEN || !DISCORD_GUILD_ID) {
      res.writeHead(500)
      res.end(
        JSON.stringify({
          success: false,
          error: 'Discord server verification is not configured. Set DISCORD_BOT_TOKEN and DISCORD_GUILD_ID.',
        }),
      )
      return
    }

    try {
      const discordResponse = await fetch(
        `https://discord.com/api/v10/guilds/${DISCORD_GUILD_ID}/members/${userId}`,
        {
          headers: {
            Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
          },
        },
      )

      if (discordResponse.status === 404) {
        res.writeHead(404)
        res.end(JSON.stringify({ success: false, error: 'Guild member not found' }))
        return
      }

      if (!discordResponse.ok) {
        const text = await discordResponse.text()
        res.writeHead(discordResponse.status)
        res.end(JSON.stringify({ success: false, error: 'Discord API error', details: text }))
        return
      }

      const member = await discordResponse.json()
      const roles = Array.isArray(member.roles) ? member.roles : []
      res.writeHead(200)
      res.end(
        JSON.stringify({
          success: true,
          admin: roles.some((role) => String(role) === REQUIRED_ADMIN_ROLE),
          roles,
        }),
      )
    } catch (error) {
      res.writeHead(500)
      res.end(JSON.stringify({ success: false, error: 'Fetch failed', details: error.message }))
    }

    return
  }

  res.writeHead(404)
  res.end(JSON.stringify({ success: false, error: 'Not found' }))
})

server.listen(PORT, () => {
  console.log(`Discord role verification server running on http://localhost:${PORT}`)
})
