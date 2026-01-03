import axios from 'axios'

const client = axios.create({
  headers: {
    Authorization: `Bot ${process.env.DISCORD_TOKEN}`,
  },
  baseURL: 'https://discord.com/api',
})

const allChannelPath = '/channels/1212765451558461551/messages'

export async function sendDiscordNotification(content: string): Promise<void> {
  await client.post(allChannelPath, { content })
}
